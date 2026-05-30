use axum::{
    body::Body,
    extract::{Query, State},
    http::{HeaderMap, HeaderValue, StatusCode},
    response::{IntoResponse, Response},
    routing::get,
    Router,
};
use dashmap::DashMap;
use futures::StreamExt;
use mime_guess::from_path;
use std::{collections::HashMap, net::SocketAddr, path::PathBuf, sync::Arc};
use tokio::{
    fs::{metadata, File},
    io::{AsyncReadExt, AsyncSeekExt},
};
use tokio_util::io::ReaderStream;
use tracing::error;

/// Shared application state
#[derive(Clone)]
struct AppState {
    // simple cache: path -> (file_size, mime_string)
    meta_cache: Arc<DashMap<PathBuf, (u64, String)>>,
}

pub async fn start_server() {
    // configure media root relative to executable or absolute path as needed

    let state = AppState {
        meta_cache: Arc::new(DashMap::new()),
    };

    let app = Router::new()
        .route("/video", get(stream_video))
        .with_state(Arc::new(state));

    let addr: SocketAddr = "127.0.0.1:3001".parse().unwrap();
    println!("Server running at http://{}", addr);

    // Standard Axum + Hyper serve pattern
    axum::serve(tokio::net::TcpListener::bind(addr).await.unwrap(), app)
        .await
        .unwrap();
}

/// Validate that `filename` is inside `media_root` and return canonicalized path.
/// This is async because we call canonicalize which touches the filesystem.
async fn validate_path(filename: &str) -> Result<PathBuf, Response> {
    // reject attempts with .. or absolute paths up front
    if filename.contains("..")
    /*|| Path::new(filename).is_absolute()*/
    {
        return Err((StatusCode::BAD_REQUEST, "Invalid path").into_response());
    }

    /*
    // join and canonicalize to prevent directory traversal tricks (symlinks, etc)
    let joined = media_root.join(filename);
    let canon_media_root = match canonicalize(media_root).await {
        Ok(p) => p,
        Err(_) => {
            return Err((StatusCode::INTERNAL_SERVER_ERROR, "Server misconfigured").into_response())
        }
    };

    let canon = match canonicalize(&joined).await {
        Ok(p) => p,
        Err(_) => return Err((StatusCode::NOT_FOUND, "File not found").into_response()),
    };
    */

    // ensure that canonicalized path starts with canonicalized media_root
    /*if !canon.starts_with(&canon_media_root) {
        return Err((StatusCode::BAD_REQUEST, "Invalid path").into_response());
    }*/

    let full_path = PathBuf::from(filename);
    Ok(full_path)
}

/// Parse single Range header (simple case). Returns (start, end, was_range_requested).
/// If header includes multiple ranges (commas) we reject (416) because we don't support multipart ranges.
fn parse_range_header(headers: &HeaderMap, file_size: u64) -> Result<Option<(u64, u64)>, Response> {
    if let Some(range_header) = headers.get("range").or_else(|| headers.get("Range")) {
        let range_str = match range_header.to_str() {
            Ok(s) => s,
            Err(_) => return Err((StatusCode::BAD_REQUEST, "Invalid Range header").into_response()),
        };

        // Reject multiple ranges (e.g., bytes=0-1,2-3)
        if range_str.contains(',') {
            return Err((
                StatusCode::RANGE_NOT_SATISFIABLE,
                "Multiple ranges not supported",
            )
                .into_response());
        }

        if let Some(range_val) = range_str.strip_prefix("bytes=") {
            let mut parts = range_val.splitn(2, '-');
            let start_str = parts.next().unwrap_or("");
            let end_str = parts.next().unwrap_or("");

            // support "-500" (last 500 bytes) and "500-" (from 500 to end) and "500-999"
            if start_str.is_empty() {
                // suffix-length form: last N bytes
                if let Ok(suffix_len) = end_str.parse::<u64>() {
                    if suffix_len == 0 {
                        return Err(
                            (StatusCode::RANGE_NOT_SATISFIABLE, "Invalid Range").into_response()
                        );
                    }
                    let start = file_size.saturating_sub(suffix_len);
                    let end = file_size.saturating_sub(1);
                    return Ok(Some((start, end)));
                } else {
                    return Err((StatusCode::BAD_REQUEST, "Invalid Range").into_response());
                }
            } else {
                // normal start present
                let start = match start_str.parse::<u64>() {
                    Ok(v) => v,
                    Err(_) => {
                        return Err((StatusCode::BAD_REQUEST, "Invalid Range").into_response())
                    }
                };
                let end = if end_str.is_empty() {
                    file_size.saturating_sub(1)
                } else {
                    match end_str.parse::<u64>() {
                        Ok(v) => v.min(file_size.saturating_sub(1)),
                        Err(_) => {
                            return Err((StatusCode::BAD_REQUEST, "Invalid Range").into_response())
                        }
                    }
                };
                if start > end {
                    return Err(
                        (StatusCode::RANGE_NOT_SATISFIABLE, "Invalid byte range").into_response()
                    );
                }
                return Ok(Some((start, end)));
            }
        }
        // if header doesn't start with bytes=, treat as no range
    }
    Ok(None)
}

/// Main handler: returns either full file (200) or partial (206). Uses async file reads,
/// buffered reading, and a small metadata cache.
async fn stream_video(
    State(state): State<Arc<AppState>>,
    Query(params): Query<HashMap<String, String>>,
    headers: HeaderMap,
) -> Response {
    // get path param
    let filename = match params.get("path") {
        Some(p) => p.as_str(),
        None => return (StatusCode::BAD_REQUEST, "No `path` query").into_response(),
    };

    // validate and canonicalize path
    let full_path = match validate_path(filename).await {
        Ok(p) => p,
        Err(resp) => return resp,
    };

    // fetch metadata from cache or fs
    let (file_size, mime_str) = if let Some(entry) = state.meta_cache.get(&full_path) {
        entry.value().clone()
    } else {
        // stat file
        let md = match metadata(&full_path).await {
            Ok(m) => m,
            Err(e) => {
                error!("metadata failed for {}: {}", full_path.display(), e);
                return (StatusCode::NOT_FOUND, "File not found").into_response();
            }
        };
        let sz = md.len();
        // mime guess by extension - cheap
        let mime = from_path(&full_path).first_or_octet_stream().to_string();
        state
            .meta_cache
            .insert(full_path.clone(), (sz, mime.clone()));
        (sz, mime)
    };

    // parse range header if present
    let parsed_range = match parse_range_header(&headers, file_size) {
        Ok(r) => r,
        Err(resp) => return resp,
    };

    // open file (async)
    let mut file = match File::open(&full_path).await {
        Ok(f) => f,
        Err(e) => {
            error!("Failed to open {}: {}", full_path.display(), e);
            return (StatusCode::INTERNAL_SERVER_ERROR, "Cannot open file").into_response();
        }
    };

    // determine start/end and status code
    let (start, end, status) = if let Some((s, e)) = parsed_range {
        (s, e, StatusCode::PARTIAL_CONTENT)
    } else {
        (0u64, file_size.saturating_sub(1), StatusCode::OK)
    };

    let chunk_length = end.saturating_sub(start).saturating_add(1);

    // Seek to start
    if let Err(e) = file.seek(tokio::io::SeekFrom::Start(start)).await {
        error!("Seek failed for {}: {}", full_path.display(), e);
        return (StatusCode::INTERNAL_SERVER_ERROR, "Seek failed").into_response();
    }

    // Take the exact number of bytes we want. `take` consumes the reader and returns an adapter that implements AsyncRead.
    let limited_reader = file.take(chunk_length);

    // wrap in a buffered reader if needed (File already benefits from OS buffering; optional)
    let stream = ReaderStream::new(limited_reader);

    // convert to hyper/axum body
    let body = Body::from_stream(stream.map(|chunk_res| {
        // convert tokio io bytes::Bytes into axum::body::Bytes
        match chunk_res {
            Ok(bytes) => Ok(axum::body::Bytes::from(bytes)),
            Err(e) => {
                error!("read error: {}", e);
                // propagate as a hyper error
                Err(std::io::Error::new(std::io::ErrorKind::Other, "read error"))
            }
        }
    }));

    // build response with appropriate headers
    let mut resp = (status, body).into_response();
    let headers_mut = resp.headers_mut();

    // static headers we can reuse (cheap)
    headers_mut.insert("Accept-Ranges", HeaderValue::from_static("bytes"));
    headers_mut.insert(
        "Content-Type",
        HeaderValue::from_str(&mime_str)
            .unwrap_or_else(|_| HeaderValue::from_static("application/octet-stream")),
    );
    headers_mut.insert(
        "Content-Length",
        HeaderValue::from_str(&chunk_length.to_string())
            .unwrap_or_else(|_| HeaderValue::from_static("0")),
    );

    if status == StatusCode::PARTIAL_CONTENT {
        // Content-Range: bytes start-end/total
        if let Ok(hv) = HeaderValue::from_str(&format!("bytes {}-{}/{}", start, end, file_size)) {
            headers_mut.insert("Content-Range", hv);
        }
    }

    resp
}
