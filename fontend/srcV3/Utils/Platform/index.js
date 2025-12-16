export default function UsePlatform() {
  const platforms = [
    { key: '_', value: '-' },
    { key: 'Facebook', value: 'Facebook' },
    { key: 'TikTok', value: 'TikTok' },
    { key: 'IG', value: 'IG' },
    { key: 'Pinterest', value: 'Pinterest' },
  ]

  const platformJson = {
    _: '-',
    Facebook: 'Facebook',
    TikTok: 'TikTok',
    IG: 'IG',
    Pinterest: 'Pinterest',
  }

  const getPlatformLabel = (key) => {
    const label = platforms.find((platform) => key === platform.key)
    return label?.value
  }

  return {
    platforms,
    platformJson,
    getPlatformLabel,
  }
}
