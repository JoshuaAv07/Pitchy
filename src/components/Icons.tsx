interface IconProps {
  name:
    | 'home'
    | 'explore'
    | 'practice'
    | 'tunings'
    | 'progress'
    | 'sun'
    | 'moon'
    | 'play'
}

export function Icon({ name }: IconProps) {
  const common = {
    width: 18,
    height: 18,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
  }

  switch (name) {
    case 'home':
      return (
        <svg {...common}>
          <path d="M4 11.5 12 5l8 6.5V20H4z" />
        </svg>
      )
    case 'explore':
      return (
        <svg {...common}>
          <circle cx="11" cy="11" r="6" />
          <path d="m20 20-3.5-3.5" />
        </svg>
      )
    case 'practice':
      return (
        <svg {...common}>
          <path d="M5 19V9l7-4 7 4v10" />
          <path d="M9 19v-6h6v6" />
        </svg>
      )
    case 'tunings':
      return (
        <svg {...common}>
          <path d="M4 7h16M4 12h16M4 17h16" />
          <circle cx="8" cy="7" r="1.6" fill="currentColor" />
          <circle cx="14" cy="12" r="1.6" fill="currentColor" />
          <circle cx="10" cy="17" r="1.6" fill="currentColor" />
        </svg>
      )
    case 'progress':
      return (
        <svg {...common}>
          <path d="M5 19V9M12 19V5M19 19v-7" />
        </svg>
      )
    case 'sun':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 3v2M12 19v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M3 12h2M19 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4" />
        </svg>
      )
    case 'moon':
      return (
        <svg {...common}>
          <path d="M19 14.5A7.5 7.5 0 1 1 9.5 5 6 6 0 0 0 19 14.5Z" />
        </svg>
      )
    case 'play':
      return (
        <svg {...common}>
          <path d="M8 6v12l10-6z" fill="currentColor" stroke="none" />
        </svg>
      )
  }
}
