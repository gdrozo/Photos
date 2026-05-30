const VIDEO_SERVER_URL = 'http://127.0.0.1:3001/video?path='

// prop definitions
interface ImageDisplayProps {
  imgRef: React.RefObject<HTMLImageElement>
  translate: { x: number; y: number }
  scale: number
  mediaSrc: string
}

export default function ImageDisplay({
  imgRef,
  translate,
  scale,
  mediaSrc,
}: ImageDisplayProps) {
  return (
    <img
      ref={imgRef}
      draggable={false}
      className='h-full object-contain will-change-transform focus-visible:outline-none'
      style={
        {
          transformOrigin: '0 0',
          transform: `translate(${translate.x}px, ${translate.y}px) scale(${scale})`,
          userSelect: 'none',
          WebkitUserDrag: 'none',
        } as any
      }
      src={mediaSrc ? `${VIDEO_SERVER_URL}${mediaSrc}` : ''}
      alt='Displayed image'
    />
  )
}
