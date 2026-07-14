interface LogoProps {
  variant?: 'full' | 'icon'
  color?: 'color' | 'white' | 'dark'
  height?: number
  className?: string
}

const logoPaths: Record<string, string> = {
  'icon-color': '/src/assets/logos/logo-icon-color.svg',
  'icon-white': '/src/assets/logos/logo-icon-white.svg',
  'icon-dark': '/src/assets/logos/logo-icon-dark.svg',
}

export const Logo = ({
  variant = 'full',
  color = 'color',
  height = 32,
  className = '',
}: LogoProps) => {
  if (variant === 'icon') {
    const src = logoPaths[`icon-${color}`] || logoPaths['icon-color']
    return (
      <img
        src={src}
        alt="Aegis"
        height={height}
        style={{ height: `${height}px`, width: 'auto' }}
        className={className}
      />
    )
  }

  return (
    <img
      src="/src/assets/logos/logo-full.svg"
      alt="Aegis"
      height={height}
      style={{ height: `${height}px`, width: 'auto' }}
      className={className}
    />
  )
}

export default Logo
