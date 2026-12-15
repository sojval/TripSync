import { useEffect, useMemo, useState } from 'react'
import { resolveDestinationImage } from '../../utils/destinationImages'

export default function DestinationPhoto({
  destination,
  title,
  state = '',
  country = 'India',
  image,
  alt,
  className = '',
}) {
  const resolved = useMemo(() => {
    if (image) {
      return { available: true, imageUrl: image, placeName: destination || title || null, message: null }
    }

    // Prefer destination, then title (users often put the place name in the trip title).
    return resolveDestinationImage(
      destination,
      title,
      [destination, state, country].filter(Boolean).join(', '),
      [title, state, country].filter(Boolean).join(', '),
    )
  }, [destination, title, state, country, image])

  const [failed, setFailed] = useState(false)

  useEffect(() => {
    setFailed(false)
  }, [resolved.imageUrl])

  if (!resolved.available || !resolved.imageUrl || failed) {
    return (
      <div
        className={`destination-photo-placeholder ${className}`.trim()}
        role="img"
        aria-label={resolved.message || 'Destination image unavailable'}
      >
        <span>Destination image unavailable</span>
      </div>
    )
  }

  return (
    <div className={`destination-photo ${className}`.trim()}>
      <img
        src={resolved.imageUrl}
        alt={alt || resolved.placeName || destination || title || 'Destination'}
        loading="lazy"
        onError={() => setFailed(true)}
      />
    </div>
  )
}
