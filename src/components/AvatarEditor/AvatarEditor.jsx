import React, { useState, useRef, useEffect } from 'react'
import { FiX, FiZoomIn, FiZoomOut, FiMove, FiRotateCw, FiSave, FiLink } from 'react-icons/fi'
import './AvatarEditor.css'

const AvatarEditor = ({ isOpen, onClose, onSave, currentAvatar }) => {
  const [image, setImage] = useState(null)
  const [imageUrl, setImageUrl] = useState('')
  const [scale, setScale] = useState(1)
  const [rotate, setRotate] = useState(0)
  const [position, setPosition] = useState({ x: 0, y: 0 })
  const [isDragging, setIsDragging] = useState(false)
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 })
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const canvasRef = useRef(null)
  const containerRef = useRef(null)

  useEffect(() => {
    if (image) {
      drawImage()
    }
  }, [image, scale, rotate, position])

  const drawImage = () => {
    if (!canvasRef.current || !image) return
    
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const size = 300
    canvas.width = size
    canvas.height = size

    ctx.clearRect(0, 0, size, size)
    ctx.save()
    ctx.translate(size / 2, size / 2)
    ctx.rotate((rotate * Math.PI) / 180)
    ctx.scale(scale, scale)
    ctx.drawImage(
      image,
      -image.width / 2 + position.x,
      -image.height / 2 + position.y,
      image.width,
      image.height
    )
    ctx.restore()
  }

  const loadImageFromUrl = (url) => {
    setIsLoading(true)
    setError('')
    
    const img = new Image()
    img.crossOrigin = "Anonymous"
    img.onload = () => {
      setImage(img)
      setScale(1)
      setRotate(0)
      setPosition({ x: 0, y: 0 })
      setIsLoading(false)
      setImageUrl('')
    }
    img.onerror = () => {
      setError('Не удалось загрузить изображение. Проверьте URL и попробуйте снова.')
      setIsLoading(false)
    }
    img.src = url
  }

  const handleUrlLoad = () => {
    if (!imageUrl.trim()) {
      setError('Введите URL изображения')
      return
    }
    loadImageFromUrl(imageUrl)
  }

  const handleMouseDown = (e) => {
    setIsDragging(true)
    setDragStart({ x: e.clientX - position.x, y: e.clientY - position.y })
  }

  const handleMouseMove = (e) => {
    if (isDragging) {
      setPosition({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y
      })
    }
  }

  const handleMouseUp = () => {
    setIsDragging(false)
  }

  const handleZoomIn = () => {
    setScale(prev => Math.min(prev + 0.1, 3))
  }

  const handleZoomOut = () => {
    setScale(prev => Math.max(prev - 0.1, 0.3))
  }

  const handleRotate = () => {
    setRotate(prev => (prev + 90) % 360)
  }

  const handleReset = () => {
    setScale(1)
    setRotate(0)
    setPosition({ x: 0, y: 0 })
  }

  const handleSave = async () => {
    if (!canvasRef.current || !image) return
    
    try {
      const dataUrl = canvasRef.current.toDataURL('image/jpeg', 0.9)
      await onSave(dataUrl)
      onClose()
    } catch (error) {
      console.error('Failed to save avatar', error)
      setError('Ошибка при сохранении аватарки')
    }
  }

  if (!isOpen) return null

  return (
    <div className="editor-overlay" onClick={onClose}>
      <div className="editor-container animate-scale-up" onClick={(e) => e.stopPropagation()}>
        <div className="editor-header">
          <h3>Редактировать аватарку</h3>
          <button className="editor-close" onClick={onClose}>
            <FiX />
          </button>
        </div>

        <div className="editor-content">
          {!image ? (
            <div className="url-area">
              <div className="url-input-group">
                <FiLink className="url-icon" />
                <input
                  type="text"
                  placeholder="Введите URL изображения (jpg, png, gif)"
                  value={imageUrl}
                  onChange={(e) => {
                    setImageUrl(e.target.value)
                    setError('')
                  }}
                  className="url-input"
                  onKeyPress={(e) => e.key === 'Enter' && handleUrlLoad()}
                />
                <button className="load-url-btn" onClick={handleUrlLoad} disabled={isLoading}>
                  {isLoading ? 'Загрузка...' : 'Загрузить'}
                </button>
              </div>
              
              {error && <div className="error-message">{error}</div>}
              
              {currentAvatar && currentAvatar !== '/default-avatar.svg' && (
                <div className="current-avatar">
                  <p>Текущая аватарка:</p>
                  <img src={currentAvatar} alt="current" />
                  <button 
                    className="use-current-btn" 
                    onClick={() => loadImageFromUrl(currentAvatar)}
                    disabled={isLoading}
                  >
                    Использовать текущую
                  </button>
                </div>
              )}
              
              <div className="url-hint">
                <p>Совет: используйте ссылки на изображения с imgur.com, postimages.org или других хостингов</p>
              </div>
            </div>
          ) : (
            <>
              <div 
                className="canvas-wrapper"
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
                ref={containerRef}
              >
                <canvas
                  ref={canvasRef}
                  width={300}
                  height={300}
                  className="editor-canvas"
                />
                {isDragging && <div className="dragging-cursor" />}
              </div>

              <div className="editor-controls">
                <button onClick={handleZoomOut} title="Уменьшить">
                  <FiZoomOut />
                </button>
                <span>{Math.round(scale * 100)}%</span>
                <button onClick={handleZoomIn} title="Увеличить">
                  <FiZoomIn />
                </button>
                <button onClick={handleRotate} title="Повернуть">
                  <FiRotateCw />
                </button>
                <button onClick={handleReset} title="Сбросить">
                  Сброс
                </button>
                <div className="move-hint">
                  <FiMove /> Перетащите для перемещения
                </div>
              </div>

              <div className="editor-actions">
                <button className="cancel-btn" onClick={() => setImage(null)}>
                  Отменить
                </button>
                <button className="save-btn" onClick={handleSave}>
                  <FiSave /> Сохранить
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default AvatarEditor