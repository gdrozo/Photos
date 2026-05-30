type TranslucentPanelProps = React.HTMLAttributes<HTMLDivElement> & {
  className?: string
  children?: React.ReactNode
  transparency?: number
  ref?: React.Ref<HTMLDivElement>
  style?: React.CSSProperties
}

function TranslucentPanel(p: TranslucentPanelProps) {
  const {
    className = '',
    children,
    ref,
    style = {},
    transparency = 60,
    ...props
  } = p

  const bgColor = {
    backgroundColor: `color-mix(in oklab, var(--color-black) /* #000 = #000000 */ ${transparency}%, transparent)`,
  }

  return (
    <div
      className={`backdrop-blur rounded-2xl ${className}`.trim()}
      {...props}
      ref={ref}
      style={{ ...bgColor, ...style }}
    >
      {children}
    </div>
  )
}

export default TranslucentPanel
