import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Route, Routes, useNavigate } from 'react-router-dom'
import {
  ArrowRight, Camera, Download, Heart, Menu, RotateCcw, Search,
  SlidersHorizontal, Sparkles, Trash2, Upload, X,
} from 'lucide-react'
import { products, sizeCharts } from './data/products'
import { recommendOutfits } from './utils/outfitEngine'

const navigation = [
  ['/', 'Home'],
  ['/try-on', 'Virtual Try-On'],
  ['/catalogue', 'Explore Clothes'],
  ['/recommendations', 'Recommendations'],
  ['/about', 'About'],
  ['/preferences', 'Preferences'],
]

function Header() {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <header className="header">
      <Link className="brand" to="/" onClick={() => setMenuOpen(false)}>
        <span className="brand-mark">F</span>
        <span>FITFUSION <b>AI</b></span>
      </Link>
      <button className="menu-button" aria-label="Toggle menu" onClick={() => setMenuOpen(!menuOpen)}>
        {menuOpen ? <X /> : <Menu />}
      </button>
      <nav className={menuOpen ? 'nav open' : 'nav'}>
        {navigation.map(([to, label]) => (
          <NavLink key={to} to={to} end={to === '/'} onClick={() => setMenuOpen(false)}>
            {label}
          </NavLink>
        ))}
      </nav>
    </header>
  )
}

function Footer() {
  return (
    <footer>
      <div className="brand footer-brand"><span className="brand-mark">F</span><span>FITFUSION <b>AI</b></span></div>
      <p>Fashion technology with privacy at its core.</p>
      <div><Link to="/privacy">Privacy</Link><Link to="/about">About</Link><a href="mailto:hello@fitfusion.ai">Contact</a></div>
    </footer>
  )
}

function ProductCard({ product, onTry }) {
  const [liked, setLiked] = useState(() => {
    const saved = JSON.parse(localStorage.getItem('ff-favourites') || '[]')
    return saved.includes(product.id)
  })

  function toggleFavourite() {
    const saved = JSON.parse(localStorage.getItem('ff-favourites') || '[]')
    const next = liked ? saved.filter(id => id !== product.id) : [...saved, product.id]
    localStorage.setItem('ff-favourites', JSON.stringify(next))
    setLiked(!liked)
  }

  return (
    <article className="product-card">
      <div className="product-image">
        <img src={product.image} alt={product.name} />
        <button className={liked ? 'heart liked' : 'heart'} onClick={toggleFavourite} aria-label="Favourite">
          <Heart size={18} fill={liked ? 'currentColor' : 'none'} />
        </button>
      </div>
      <div className="product-info">
        <p className="eyebrow">{product.brand} · {product.category}</p>
        <h3>{product.name}</h3>
        <div className="product-bottom">
          <strong>₹{product.price.toLocaleString('en-IN')}</strong>
          <button className="text-button" onClick={() => onTry?.(product)}>Try on <ArrowRight size={15} /></button>
        </div>
      </div>
    </article>
  )
}

function Home() {
  const navigate = useNavigate()
  const chooseProduct = product => {
    sessionStorage.setItem('ff-product', product.id)
    navigate('/try-on')
  }

  return (
    <>
      <main>
        <section className="hero">
          <div className="hero-copy">
            <p className="kicker"><Sparkles size={14} /> AI-POWERED FASHION STUDIO</p>
            <h1>Discover your style.<br /><em>Try it virtually.</em><br />Find your fit.</h1>
            <p className="hero-lead">Your personal AI fashion stylist — before you buy.</p>
            <div className="hero-actions">
              <button className="primary" onClick={() => navigate('/try-on')}><Camera size={18} /> Start Virtual Try-On</button>
              <button className="secondary" onClick={() => navigate('/photo')}>Upload a Photo</button>
            </div>
          </div>
          <div className="hero-visual">
            <div className="hero-orbit" />
            <img src={products[1].image} alt="Fashion model" />
            <div className="floating-card"><span className="pulse" /><div><small>BEST MATCH</small><strong>Modern Essentials</strong></div></div>
          </div>
        </section>
        <section className="feature-strip">
          <button onClick={() => navigate('/try-on')}><Camera /><div><b>Virtual Try-On</b><span>Live or uploaded photos</span></div></button>
          <button onClick={() => navigate('/colours')}><span className="palette-icon">C</span><div><b>Colour Analysis</b><span>Explore complementary colours</span></div></button>
          <button onClick={() => navigate('/size')}><SlidersHorizontal /><div><b>Smart Sizing</b><span>Get a more informed size</span></div></button>
        </section>
        <section className="section">
          <div className="section-heading">
            <div><p className="eyebrow">CURATED FOR YOU</p><h2>Featured looks</h2></div>
            <Link to="/catalogue" className="text-button">Explore all <ArrowRight size={16} /></Link>
          </div>
          <div className="product-grid">
            {products.slice(0, 4).map(product => <ProductCard key={product.id} product={product} onTry={chooseProduct} />)}
          </div>
        </section>
        <section className="how section">
          <p className="eyebrow">HOW IT WORKS</p><h2>Three steps. One smarter wardrobe.</h2>
          <div className="steps">
            <div><span>01</span><h3>Choose</h3><p>Explore clothes by occasion, category and colour.</p></div>
            <div><span>02</span><h3>Try</h3><p>Use your camera or upload a photo for a 2D garment preview.</p></div>
            <div><span>03</span><h3>Discover</h3><p>Get colour, size and outfit suggestions you can compare.</p></div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}

function loadGarmentPng(product, imageCache, pendingLoads) {
  if (imageCache.has(product.id)) return Promise.resolve(imageCache.get(product.id))
  if (pendingLoads.has(product.id)) return pendingLoads.get(product.id)

  const pending = new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error(`Could not load the transparent PNG overlay for ${product.name}.`))
    image.src = product.overlayImage
  })
    .then(image => {
      imageCache.set(product.id, image)
      return image
    })
    .finally(() => pendingLoads.delete(product.id))
  pendingLoads.set(product.id, pending)
  return pending
}

async function createPoseLandmarker(runningMode = 'VIDEO') {
  const vision = await import('@mediapipe/tasks-vision')
  const fileset = await vision.FilesetResolver.forVisionTasks(
    'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.35/wasm',
  )
  return vision.PoseLandmarker.createFromOptions(fileset, {
    baseOptions: {
      modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/latest/pose_landmarker_lite.task',
      delegate: 'CPU',
    },
    runningMode,
    numPoses: 1,
    minPoseDetectionConfidence: 0.5,
    minPosePresenceConfidence: 0.5,
    minTrackingConfidence: 0.5,
  })
}

function getErrorMessage(error, fallback) {
  if (error instanceof Error && error.message) return error.message
  if (error instanceof Event) return `${error.type || 'Unknown'} event from ${error.target?.constructor?.name || 'browser'}`
  if (typeof error === 'string' && error) return error
  return fallback
}

function normalizeAngle(angle) {
  if (angle > Math.PI / 2) return angle - Math.PI
  if (angle < -Math.PI / 2) return angle + Math.PI
  return angle
}

function TryOn({ photoMode = false }) {
  const [selected, setSelected] = useState(() => products.find(product => product.id === sessionStorage.getItem('ff-product')) || products[0])
  const [status, setStatus] = useState(photoMode ? 'Upload a photo and select a garment for a local 2D preview.' : 'Choose a garment, then start detection.')
  const [cameraOn, setCameraOn] = useState(false)
  const [cameraStarting, setCameraStarting] = useState(false)
  const [photoUrl, setPhotoUrl] = useState('')
  const [photoDetected, setPhotoDetected] = useState(false)
  const [photoProcessing, setPhotoProcessing] = useState(false)
  const [photoError, setPhotoError] = useState('')
  const [showSkeleton, setShowSkeleton] = useState(false)
  const [devices, setDevices] = useState([])
  const [deviceId, setDeviceId] = useState('')
  const photoInputRef = useRef(null)
  const photoImageRef = useRef(null)
  const photoLandmarksRef = useRef(null)
  const photoPoseRef = useRef(null)
  const photoRequestRef = useRef(0)
  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const streamRef = useRef(null)
  const garmentImagesRef = useRef(new Map())
  const garmentLoadsRef = useRef(new Map())
  const selectedRef = useRef(selected)
  const showSkeletonRef = useRef(showSkeleton)
  const selectedGarmentRef = useRef(null)
  const cameraRequestRef = useRef(0)
  const cameraStartingRef = useRef(false)
  const poseRef = useRef(null)
  const rafRef = useRef(null)
  const isUploading = photoMode

  selectedRef.current = selected
  showSkeletonRef.current = showSkeleton

  useEffect(() => () => {
    stopCamera()
    photoRequestRef.current += 1
    poseRef.current?.close()
    photoPoseRef.current?.close()
  }, [])
  useEffect(() => {
    let cancelled = false
    loadGarmentPng(selected, garmentImagesRef.current, garmentLoadsRef.current)
      .then(() => {
        if (!cancelled && isUploading && photoLandmarksRef.current) renderPhotoOverlay()
      })
      .catch(error => {
        if (!cancelled) {
          console.error('Garment PNG preparation failed:', error)
          const message = `The selected garment overlay could not be prepared: ${getErrorMessage(error, 'Try selecting this garment again.')}`
          if (isUploading) setPhotoError(message)
          else setStatus(message)
        }
      })
    return () => { cancelled = true }
  }, [selected.id, isUploading])
  useEffect(() => () => {
    if (photoUrl) URL.revokeObjectURL(photoUrl)
  }, [photoUrl])
  useEffect(() => {
    if (isUploading && photoLandmarksRef.current) renderPhotoOverlay()
  }, [showSkeleton, isUploading])

  async function startCamera() {
    if (cameraStartingRef.current || cameraOn) return

    if (!window.isSecureContext) {
      setStatus('Camera access requires a secure connection, such as HTTPS or localhost.')
      return
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setStatus('This browser does not support camera access. Try a current version of Chrome.')
      return
    }

    cameraStartingRef.current = true
    const requestId = ++cameraRequestRef.current
    setCameraStarting(true)
    try {
      setStatus('Requesting camera permission...')
      if (navigator.permissions?.query) {
        try {
          const permission = await navigator.permissions.query({ name: 'camera' })
          if (permission.state === 'denied') {
            setStatus('Camera permission is blocked. Allow camera access for this site in Chrome settings.')
            return
          }
        } catch {
          setStatus('Camera permission status could not be checked. Requesting access from the browser...')
        }
      }
      if (requestId !== cameraRequestRef.current) return

      const videoConstraints = deviceId
        ? { deviceId: { exact: deviceId }, width: { ideal: 1280 }, height: { ideal: 720 } }
        : { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } }
      const stream = await navigator.mediaDevices.getUserMedia({ video: videoConstraints, audio: false })
      if (requestId !== cameraRequestRef.current) {
        stream.getTracks().forEach(track => track.stop())
        return
      }

      streamRef.current = stream
      const video = videoRef.current
      if (!video) {
        stream.getTracks().forEach(track => track.stop())
        streamRef.current = null
        throw new Error('The camera preview is unavailable.')
      }
      video.srcObject = stream
      await video.play()
      setCameraOn(true)
      setStatus('Camera is live. Loading pose detection...')

      navigator.mediaDevices.enumerateDevices()
        .then(inputs => {
          if (requestId === cameraRequestRef.current) {
            setDevices(inputs.filter(device => device.kind === 'videoinput'))
          }
        })
        .catch(error => {
          if (requestId === cameraRequestRef.current) {
            setStatus(`Camera is live, but camera selection could not be loaded: ${error.message || 'device access failed.'}`)
          }
        })

      try {
        const pose = poseRef.current || await createPoseLandmarker('VIDEO')
        if (requestId !== cameraRequestRef.current) {
          if (pose !== poseRef.current) pose.close()
          return
        }
        poseRef.current = pose
        setStatus('Camera ready. Hold a full or upper-body pose.')
        processLive()
      } catch (error) {
        if (requestId === cameraRequestRef.current) {
          console.error('MediaPipe pose initialization failed:', error)
          setStatus(`Camera is live, but pose detection could not load: ${getErrorMessage(error, 'Check your connection and try again.')}`)
        }
      }
    } catch (error) {
      if (requestId === cameraRequestRef.current) {
        const messages = {
          NotAllowedError: 'Camera permission was denied or blocked. Allow camera access for this site and check Windows privacy settings.',
          NotFoundError: 'No camera was found. Connect or enable a camera, then try again.',
          NotReadableError: 'The camera is already in use or could not be started. Close other camera apps and try again.',
          OverconstrainedError: 'The selected camera is unavailable. Choose another camera or use the default.',
          SecurityError: 'Camera access is blocked by browser security settings. Use HTTPS or localhost and check site permissions.',
          AbortError: 'The camera request was interrupted. Try starting it again.',
        }
        setStatus(messages[error.name] || `Unable to start the camera: ${getErrorMessage(error, 'Check browser and device permissions.')}`)
        stopCamera()
      }
    } finally {
      if (requestId === cameraRequestRef.current) {
        cameraStartingRef.current = false
        setCameraStarting(false)
      }
    }
  }

  function stopCamera() {
    cameraRequestRef.current += 1
    cameraStartingRef.current = false
    if (rafRef.current) cancelAnimationFrame(rafRef.current)
    streamRef.current?.getTracks().forEach(track => track.stop())
    streamRef.current = null
    if (videoRef.current) videoRef.current.srcObject = null
    setCameraOn(false)
    setCameraStarting(false)
  }

  function processLive() {
    function frame() {
      const video = videoRef.current
      const canvas = canvasRef.current
      if (!video || !canvas) return
      if (video.readyState < 2) {
        rafRef.current = requestAnimationFrame(frame)
        return
      }
      if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
        canvas.width = video.videoWidth
        canvas.height = video.videoHeight
      }
      try {
        const context = canvas.getContext('2d')
        if (!context) throw new Error('The preview canvas could not be initialized.')
        context.clearRect(0, 0, canvas.width, canvas.height)
        const result = poseRef.current?.detectForVideo(video, performance.now())
        const landmarks = result?.landmarks?.[0]
        if (landmarks) {
          drawGarment(context, landmarks, canvas.width, canvas.height, selectedRef.current, garmentImagesRef.current.get(selectedRef.current.id), showSkeletonRef.current)
        }
        else setStatus('No body detected. Move fully into the frame and improve lighting.')
        rafRef.current = requestAnimationFrame(frame)
      } catch (error) {
        rafRef.current = null
        console.error('MediaPipe pose detection failed:', error)
        setStatus(`Camera is live, but pose detection failed: ${getErrorMessage(error, 'Restart the try-on session and try again.')}`)
      }
    }
    rafRef.current = requestAnimationFrame(frame)
  }

  function drawGarment(context, landmarks, width, height, product, garment, showLandmarks = false) {
    if (!garment) return
    const left = landmarks[11]
    const right = landmarks[12]
    const nose = landmarks[0]
    const leftElbow = landmarks[13]
    const rightElbow = landmarks[14]
    const leftWrist = landmarks[15]
    const rightWrist = landmarks[16]
    const hipLeft = landmarks[23]
    const hipRight = landmarks[24]
    if (!left || !right || left.visibility < 0.45 || right.visibility < 0.45) return

    const leftX = left.x * width
    const rightX = right.x * width
    const leftY = left.y * height
    const rightY = right.y * height
    const shoulderWidth = Math.hypot(rightX - leftX, rightY - leftY)
    const shoulderCenterX = (leftX + rightX) / 2
    const shoulderCenterY = (leftY + rightY) / 2
    const shoulderAngle = normalizeAngle(Math.atan2(rightY - leftY, rightX - leftX))
    const armsVisible = [leftElbow, rightElbow, leftWrist, rightWrist].every(point => point && point.visibility >= 0.3)
    const armSpan = armsVisible
      ? Math.hypot((rightWrist.x - leftWrist.x) * width, (rightWrist.y - leftWrist.y) * height)
      : shoulderWidth
    const hipsVisible = hipLeft && hipRight && hipLeft.visibility >= 0.35 && hipRight.visibility >= 0.35
    const hipLeftX = hipsVisible ? hipLeft.x * width : leftX - shoulderWidth * 0.15
    const hipRightX = hipsVisible ? hipRight.x * width : rightX + shoulderWidth * 0.15
    const hipCenterX = (hipLeftX + hipRightX) / 2
    const hipCenterY = hipsVisible ? ((hipLeft.y + hipRight.y) / 2) * height : shoulderCenterY + shoulderWidth * 1.25
    const torsoHeight = Math.max(hipCenterY - shoulderCenterY, shoulderWidth * 0.8)
    const isBottom = product.type === 'bottom'
    const centerX = isBottom ? hipCenterX : shoulderCenterX
    const faceSafeTop = nose && Number.isFinite(nose.y)
      ? Math.max(0, nose.y * height) + shoulderWidth * 0.85
      : shoulderCenterY + shoulderWidth * 0.15
    const topY = isBottom
      ? hipCenterY
      : Math.max(height * 0.3, shoulderCenterY - shoulderWidth * 0.02, faceSafeTop)
    const angle = isBottom
      ? hipsVisible ? normalizeAngle(Math.atan2((hipRight.y - hipLeft.y) * height, hipRightX - hipLeftX)) : 0
      : shoulderAngle
    const garmentWidth = (isBottom
      ? Math.hypot(hipRightX - hipLeftX, hipsVisible ? (hipRight.y - hipLeft.y) * height : 0)
      : Math.max(shoulderWidth, armSpan * 0.72)) * 1.55
    const garmentHeight = isBottom
      ? torsoHeight * 1.65
      : product.type === 'dress'
        ? torsoHeight * 1.85
        : torsoHeight * 1.18
    if (!Number.isFinite(garmentWidth) || !Number.isFinite(garmentHeight) || garmentWidth <= 0 || garmentHeight <= 0) return

    context.save()
    try {
      context.translate(centerX, topY)
      context.rotate(angle)
      context.drawImage(garment, -garmentWidth / 2, 0, garmentWidth, garmentHeight)
      if (showLandmarks) {
        landmarks.forEach(point => {
          if (point.visibility > 0.5) {
            context.beginPath()
            context.arc(point.x * width, point.y * height, 3, 0, Math.PI * 2)
            context.fillStyle = '#a3ff12'
            context.fill()
          }
        })
      }
    } finally {
      context.restore()
    }
    setStatus('Pose detected. The 2D overlay follows your upper-body landmarks.')
  }

  function renderPhotoOverlay() {
    const image = photoImageRef.current
    const landmarks = photoLandmarksRef.current
    const canvas = canvasRef.current
    if (!image || !landmarks || !canvas) return

    canvas.width = image.naturalWidth
    canvas.height = image.naturalHeight
    const context = canvas.getContext('2d')
    if (!context) {
      setPhotoError('The photo preview canvas could not be initialized.')
      return
    }
    context.clearRect(0, 0, canvas.width, canvas.height)
    const garment = garmentImagesRef.current.get(selectedRef.current.id)
    if (!garment) return
    drawGarment(context, landmarks, canvas.width, canvas.height, selectedRef.current, garment, showSkeletonRef.current)
  }

  function handlePhoto(event) {
    const file = event.target.files?.[0]
    if (!file) return
    if (event.currentTarget) event.currentTarget.value = ''
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setPhotoError('Please choose a JPG, PNG or WebP image.')
      return
    }
    if (file.size > 10 * 1024 * 1024) {
      setPhotoError('Image is larger than 10 MB. Choose a smaller file.')
      return
    }
    const requestId = ++photoRequestRef.current
    const url = URL.createObjectURL(file)
    photoImageRef.current = null
    photoLandmarksRef.current = null
    setPhotoDetected(false)
    setPhotoError('')
    setPhotoProcessing(true)
    setPhotoUrl(url)
    setStatus('Loading the photo and detecting its pose...')

    const image = new Image()
    image.onload = async () => {
      try {
        const pose = photoPoseRef.current || await createPoseLandmarker('IMAGE')
        if (requestId !== photoRequestRef.current) {
          if (pose !== photoPoseRef.current) pose.close()
          return
        }
        photoPoseRef.current = pose
        photoImageRef.current = image
        const result = pose.detect(image)
        const landmarks = result?.landmarks?.[0]
        if (!landmarks) {
          setPhotoError('No person detected. Try a clear photo with visible shoulders and hips.')
          setStatus('Photo loaded, but no pose was detected.')
          return
        }
        photoLandmarksRef.current = landmarks
        setPhotoDetected(true)
        renderPhotoOverlay()
        setStatus('Pose detected. Select a garment for a local 2D preview.')
      } catch (error) {
        console.error('MediaPipe photo pose processing failed:', error)
        setPhotoError(`Pose detection failed: ${getErrorMessage(error, 'Check the image and try again.')}`)
        setStatus('Photo loaded, but pose detection failed.')
      } finally {
        if (requestId === photoRequestRef.current) setPhotoProcessing(false)
      }
    }
    image.onerror = () => {
      if (requestId === photoRequestRef.current) {
        setPhotoError('The selected image could not be opened.')
        setPhotoProcessing(false)
        setStatus('The selected photo could not be opened.')
      }
    }
    image.src = url
  }

  function focusGarmentChoices() {
    selectedGarmentRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    selectedGarmentRef.current?.focus({ preventScroll: true })
  }

  function downloadPreview() {
    const image = photoImageRef.current
    const landmarks = photoLandmarksRef.current
    const garment = garmentImagesRef.current.get(selected.id)
    if (!image || !landmarks || !garment) return

    const output = document.createElement('canvas')
    output.width = image.naturalWidth
    output.height = image.naturalHeight
    const context = output.getContext('2d')
    if (!context) {
      setPhotoError('The download canvas could not be initialized.')
      return
    }
    context.drawImage(image, 0, 0)
    drawGarment(context, landmarks, output.width, output.height, selected, garment)
    const link = document.createElement('a')
    link.download = `fitfusion-${selected.id}-2d-preview.png`
    link.href = output.toDataURL('image/png')
    document.body.appendChild(link)
    link.click()
    link.remove()
  }

  function removePhoto() {
    photoRequestRef.current += 1
    setPhotoUrl('')
    photoImageRef.current = null
    photoLandmarksRef.current = null
    setPhotoDetected(false)
    setPhotoProcessing(false)
    setPhotoError('')
    const canvas = canvasRef.current
    if (canvas) canvas.getContext('2d')?.clearRect(0, 0, canvas.width, canvas.height)
    if (photoInputRef.current) photoInputRef.current.value = ''
    setStatus('Photo removed.')
  }

  return (
    <main className="tryon-page">
      <div className="page-heading"><p className="eyebrow">{isUploading ? 'PHOTO STUDIO' : 'LIVE STUDIO'}</p><h1>{isUploading ? 'Upload & try on' : 'Virtual fitting room'}</h1></div>
      <div className="tryon-layout">
        <div className="camera-panel">
          <div className="camera-stage">
            {isUploading ? (
              <>
                {photoUrl
                  ? <><img className="photo-preview" src={photoUrl} alt="Uploaded photo preview" /><canvas ref={canvasRef} className="overlay-canvas photo-overlay-canvas" /></>
                  : <label className="upload-drop" htmlFor="person-photo-input"><Upload /><strong>Upload your photo</strong><span>JPG, PNG or WebP · Maximum 10 MB</span></label>}
                <input id="person-photo-input" ref={photoInputRef} className="photo-upload-input" type="file" accept="image/jpeg,image/png,image/webp" onChange={handlePhoto} />
              </>
            ) : (
              <><video ref={videoRef} className="camera-video" autoPlay playsInline muted /><canvas ref={canvasRef} className="overlay-canvas" />
                {!cameraOn && <div className="camera-empty"><Camera /><strong>Your camera preview</strong><span>Start the camera to begin live try-on</span></div>}
              </>
            )}
            <div className="status-pill"><span />{status}</div>
          </div>
          <div className={isUploading ? 'camera-controls photo-controls' : 'camera-controls'}>
            {!isUploading
              ? cameraOn || cameraStarting
                ? <button className="danger" onClick={stopCamera}><Trash2 size={17} /> Stop Camera</button>
                : <button className="primary" onClick={startCamera} disabled={cameraStarting}><Camera size={17} /> Start Camera</button>
              : <><button className="secondary" onClick={() => photoInputRef.current?.click()}><Upload size={17} /> Replace Photo</button>
                {photoUrl && <>
                  <button className="secondary" onClick={removePhoto}><Trash2 size={17} /> Remove Photo</button>
                  <button className="primary" onClick={downloadPreview} disabled={!photoDetected || photoProcessing}>
                    <Download size={17} /> Download PNG
                  </button>
                </>}
                </>}
            {!isUploading && devices.length > 1 && <select value={deviceId} onChange={event => setDeviceId(event.target.value)}><option value="">Default camera</option>{devices.map((device, index) => <option key={device.deviceId} value={device.deviceId}>{device.label || `Camera ${index + 1}`}</option>)}</select>}
            <label className="check-control"><input type="checkbox" checked={showSkeleton} onChange={event => setShowSkeleton(event.target.checked)} /> Show landmarks</label>
          </div>
          {isUploading && <p className="photo-mode-note">Local MediaPipe and Canvas preview · 2D overlay, not photorealistic generation</p>}
          {isUploading && photoProcessing && <div className="photo-progress" role="status" aria-live="polite"><span className="photo-spinner" /> Loading pose detection…</div>}
          {isUploading && photoError && <p className="generation-error" role="alert">{photoError}</p>}
        </div>
        <aside className="garment-drawer">
          <div className="drawer-heading"><div><p className="eyebrow">SELECT A LOOK</p><h2>Garments</h2></div>
            {!isUploading && <button className="text-button" onClick={focusGarmentChoices}>Change Dress</button>}
            <span>{products.length}</span></div>
          <div className="garment-list">{products.map(product => (
            <button key={product.id} ref={selected.id === product.id ? selectedGarmentRef : null} className={selected.id === product.id ? 'garment-item active' : 'garment-item'} onClick={() => setSelected(product)}>
              <img src={product.image} alt="" /><div><strong>{product.name}</strong><span>{product.category} · ₹{product.price}</span></div>
            </button>
          ))}</div>
          <button className="reset-button" onClick={() => setSelected(products[0])}><RotateCcw size={16} /> Reset Outfit</button>
        </aside>
      </div>
    </main>
  )
}

function Catalogue() {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')
  const [colour, setColour] = useState('All')
  const categories = ['All', ...new Set(products.map(product => product.category))]
  const colours = ['All', ...new Set(products.flatMap(product => product.colours))]
  const filtered = products.filter(product =>
    (category === 'All' || product.category === category)
    && (colour === 'All' || product.colours.includes(colour))
    && `${product.name} ${product.brand}`.toLowerCase().includes(query.toLowerCase()),
  )
  const tryProduct = product => {
    sessionStorage.setItem('ff-product', product.id)
    navigate('/try-on')
  }

  return (
    <main className="section catalogue-page">
      <div className="page-heading"><p className="eyebrow">EXPLORE</p><h1>Clothing catalogue</h1></div>
      <div className="catalogue-tools">
        <label className="search-box"><Search /><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search clothes or brands" /></label>
        <select value={category} onChange={event => setCategory(event.target.value)}>{categories.map(value => <option key={value}>{value}</option>)}</select>
        <select value={colour} onChange={event => setColour(event.target.value)}>{colours.map(value => <option key={value}>{value}</option>)}</select>
      </div>
      <p className="result-count">{filtered.length} pieces found</p>
      <div className="product-grid">{filtered.map(product => <ProductCard key={product.id} product={product} onTry={tryProduct} />)}</div>
      {filtered.length === 0 && <div className="empty-state"><Search /><h2>No pieces match</h2><p>Try clearing a filter or searching another style.</p></div>}
    </main>
  )
}

function SizeRecommendation() {
  const [form, setForm] = useState({ height: '', weight: '', category: 'Tops', chest: '', waist: '' })
  const [result, setResult] = useState(null)
  const update = (key, value) => setForm(current => ({ ...current, [key]: value }))

  function calculate(event) {
    event.preventDefault()
    const height = Number(form.height)
    const weight = Number(form.weight)
    if (!height || !weight || height < 120 || height > 230 || weight < 35 || weight > 180) {
      setResult({ error: 'Enter a height from 120–230 cm and weight from 35–180 kg.' })
      return
    }
    const chart = sizeCharts[form.category] || sizeCharts.Tops
    let size
    let alternatives = []
    let explanation
    if (form.chest) {
      const chest = Number(form.chest)
      alternatives = Object.entries(chart).filter(([, ranges]) => {
        const range = ranges.chest || ranges.bust
        return range && chest >= range[0] && chest <= range[1]
      }).map(([label]) => label)
      size = alternatives[0]
      explanation = size ? `Chest ${chest} cm falls within this sample chart’s ${size} range.` : 'No exact range matched. Review the chart manually.'
    } else {
      size = weight < 55 ? 'S' : weight < 68 ? 'M' : weight < 82 ? 'L' : 'XL'
      explanation = 'Rough estimate using height and weight only. Body measurements and garment cut can change fit.'
    }
    setResult({ size, alternatives, explanation, chart })
  }

  return (
    <main className="section recommendation-page">
      <div className="page-heading"><p className="eyebrow">FIND YOUR FIT</p><h1>Size recommendations</h1><p>Compare your measurements with clear, sample size charts.</p></div>
      <div className="form-layout">
        <form className="info-card" onSubmit={calculate}>
          <h2>Your measurements</h2>
          <div className="form-grid">
            <label>Height (cm)<input type="number" value={form.height} onChange={event => update('height', event.target.value)} placeholder="e.g. 168" /></label>
            <label>Weight (kg)<input type="number" value={form.weight} onChange={event => update('weight', event.target.value)} placeholder="e.g. 62" /></label>
            <label>Clothing category<select value={form.category} onChange={event => update('category', event.target.value)}><option>Tops</option><option>Shirts</option><option>Dresses</option></select></label>
            <label>Brand<select defaultValue="Demonstration brand"><option>Demonstration brand</option></select></label>
            <label>Chest / Bust (cm, optional)<input type="number" value={form.chest} onChange={event => update('chest', event.target.value)} placeholder="Optional" /></label>
            <label>Waist (cm, optional)<input type="number" value={form.waist} onChange={event => update('waist', event.target.value)} placeholder="Optional" /></label>
          </div>
          <button className="primary" type="submit">Calculate Size</button>
        </form>
        <div className="result-card">
          {result?.error ? <><h2>Check your details</h2><p>{result.error}</p></>
            : result ? <><p className="eyebrow">RECOMMENDED SIZE</p><div className="size-result">{result.size || '—'}</div>
              {result.alternatives.length > 1 && <p>Nearby alternatives: {result.alternatives.join(', ')}</p>}
              <p>{result.explanation}</p><small>Demonstration chart only · fit is not guaranteed.</small></>
              : <><div className="result-icon"><SlidersHorizontal /></div><h2>Your size estimate</h2><p>Enter your details to receive a transparent recommendation.</p></>}
        </div>
      </div>
      {result?.chart && <div className="chart-card"><h2>Size chart</h2><div className="table-wrap"><table><thead><tr><th>Size</th><th>Chest / Bust</th><th>Waist / Hip</th></tr></thead>
        <tbody>{Object.entries(result.chart).map(([size, ranges]) => <tr key={size}><td><b>{size}</b></td><td>{(ranges.chest || ranges.bust || []).join('–')} cm</td><td>{(ranges.waist || ranges.hip || []).join('–')} cm</td></tr>)}</tbody>
      </table></div></div>}
    </main>
  )
}

function ColourRecommendations() {
  const [imageUrl, setImageUrl] = useState('')
  const [hex, setHex] = useState('#B98A72')
  const [sampling, setSampling] = useState(false)
  const imageRef = useRef(null)
  const canvasRef = useRef(null)
  const palettes = [
    { name: 'Warm Neutrals', rule: 'Soft contrast', colours: ['#B86F50', '#A3A58C', '#E5D5C5'] },
    { name: 'Cool Contrast', rule: 'Cool complementary', colours: ['#31506F', '#A8BFC5', '#7C718C'] },
    { name: 'Classic Earth', rule: 'Natural balance', colours: ['#747652', '#D1BFA7', '#4A3F35'] },
  ]

  function loadImage(event) {
    const file = event.target.files?.[0]
    if (!file) return
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 10 * 1024 * 1024) return
    setImageUrl(URL.createObjectURL(file))
  }

  function sample(event) {
    if (!sampling || !imageRef.current) return
    const image = imageRef.current
    const canvas = canvasRef.current
    canvas.width = image.naturalWidth
    canvas.height = image.naturalHeight
    const context = canvas.getContext('2d')
    context.drawImage(image, 0, 0)
    const bounds = image.getBoundingClientRect()
    const x = (event.clientX - bounds.left) / bounds.width * canvas.width
    const y = (event.clientY - bounds.top) / bounds.height * canvas.height
    const pixels = []
    for (let dy = -8; dy <= 8; dy += 4) {
      for (let dx = -8; dx <= 8; dx += 4) {
        const px = Math.max(0, Math.min(canvas.width - 1, Math.round(x + dx)))
        const py = Math.max(0, Math.min(canvas.height - 1, Math.round(y + dy)))
        const data = context.getImageData(px, py, 1, 1).data
        pixels.push([data[0], data[1], data[2]])
      }
    }
    pixels.sort((a, b) => (a[0] + a[1] + a[2]) - (b[0] + b[1] + b[2]))
    setHex(`#${pixels[Math.floor(pixels.length / 2)].map(value => value.toString(16).padStart(2, '0')).join('').toUpperCase()}`)
  }

  return (
    <main className="section colour-page">
      <div className="page-heading"><p className="eyebrow">COLOUR STUDIO</p><h1>Find your clothing palette</h1><p>An approximate, adjustable estimate — lighting and shadows can affect results.</p></div>
      <div className="colour-layout">
        <div className="photo-sampler">
          {imageUrl
            ? <><div className="sampler-stage" onClick={sample}><img ref={imageRef} src={imageUrl} alt="Colour sample source" /><canvas ref={canvasRef} className="hidden-canvas" /></div>
              <button className={sampling ? 'primary' : 'secondary'} onClick={() => setSampling(!sampling)}>{sampling ? 'Click a skin area to sample' : 'Enable manual sampling'}</button></>
            : <label className="upload-drop"><Upload /><strong>Select a clear portrait</strong><span>Choose a photo with visible skin</span><input type="file" accept="image/jpeg,image/png,image/webp" onChange={loadImage} /></label>}
        </div>
        <aside className="palette-panel">
          <p className="eyebrow">ESTIMATED COLOUR</p>
          <div className="estimated"><span style={{ background: hex }} /><div><b>{hex}</b><small>Confirm or adjust manually</small></div></div>
          <label>Adjust estimate<input type="color" value={hex} onChange={event => setHex(event.target.value.toUpperCase())} /></label>
          <h2>Suggested palettes</h2>
          {palettes.map(palette => <div className="palette-card" key={palette.name}><div>{palette.colours.map(colour => <span key={colour} style={{ background: colour }} title={colour} />)}</div><b>{palette.name}</b><small>{palette.rule}</small></div>)}
        </aside>
      </div>
    </main>
  )
}

function OutfitRecommendations() {
  const [preferences, setPreferences] = useState({ occasion: 'College', category: 'All', colour: 'Any', size: 'Any', maxBudget: '' })
  const [results, setResults] = useState(() => recommendOutfits(products, { occasion: 'College' }))
  const navigate = useNavigate()
  const update = (key, value) => setPreferences(current => ({ ...current, [key]: value }))
  const tryProduct = product => {
    sessionStorage.setItem('ff-product', product.id)
    navigate('/try-on')
  }

  return (
    <main className="section outfit-page">
      <div className="page-heading"><p className="eyebrow">YOUR STYLE MATCHES</p><h1>Outfit recommendations</h1></div>
      <div className="outfit-layout">
        <aside className="filter-card">
          <h2>Find my look</h2>
          <label>Occasion<select value={preferences.occasion} onChange={event => update('occasion', event.target.value)}>{['College', 'Casual', 'Office', 'Party', 'Wedding', 'Festival', 'Traditional events'].map(value => <option key={value}>{value}</option>)}</select></label>
          <label>Category<select value={preferences.category} onChange={event => update('category', event.target.value)}><option>All</option>{[...new Set(products.map(product => product.category))].map(value => <option key={value}>{value}</option>)}</select></label>
          <label>Preferred colour<select value={preferences.colour} onChange={event => update('colour', event.target.value)}><option>Any</option>{[...new Set(products.flatMap(product => product.colours))].map(value => <option key={value}>{value}</option>)}</select></label>
          <label>Size<select value={preferences.size} onChange={event => update('size', event.target.value)}><option>Any</option>{['XS', 'S', 'M', 'L', 'XL', 'XXL'].map(value => <option key={value}>{value}</option>)}</select></label>
          <label>Maximum budget (₹)<input type="number" value={preferences.maxBudget} onChange={event => update('maxBudget', event.target.value)} placeholder="e.g. 2500" /></label>
          <button className="primary" onClick={() => setResults(recommendOutfits(products, preferences))}>Find outfits</button>
        </aside>
        <div className="outfit-results">
          <div className="result-heading"><h2>{results.length} recommended looks</h2><span>Rule-based matching</span></div>
          {results.map(product => <article className="outfit-card" key={product.id}>
            <img src={product.image} alt={product.name} />
            <div><p className="eyebrow">{product.category} · {product.brand}</p><h3>{product.name}</h3><p className="reason">{product.reasons.join(' · ')}</p>
              <div className="chips">{product.colours.map(colour => <span key={colour}>{colour}</span>)}</div><strong>₹{product.price.toLocaleString('en-IN')}</strong>
            </div>
            <button className="secondary" onClick={() => tryProduct(product)}>Try On</button>
          </article>)}
          {results.length === 0 && <div className="empty-state"><Sparkles /><h2>No exact matches</h2><p>Remove a filter or increase your budget.</p></div>}
        </div>
      </div>
    </main>
  )
}

function Recommendations() {
  return (
    <main className="section">
      <div className="page-heading"><p className="eyebrow">STYLE GUIDANCE</p><h1>Recommendations</h1></div>
      <div className="recommendation-grid">
        <Link to="/colours" className="recommendation-card"><span>C</span><div><p className="eyebrow">COLOUR</p><h2>Colour palette</h2><p>Estimate and confirm a visible skin colour to explore clothing palettes.</p></div><ArrowRight /></Link>
        <Link to="/size" className="recommendation-card"><SlidersHorizontal /><div><p className="eyebrow">FIT</p><h2>Size recommendation</h2><p>Use measurements and a documented sample size chart.</p></div><ArrowRight /></Link>
        <Link to="/outfits" className="recommendation-card"><Sparkles /><div><p className="eyebrow">STYLE</p><h2>Outfit finder</h2><p>Filter catalogue pieces for occasion, colour, size and budget.</p></div><ArrowRight /></Link>
      </div>
    </main>
  )
}

function Preferences() {
  const [preferences, setPreferences] = useState(() => JSON.parse(localStorage.getItem('ff-preferences') || '{}'))
  const [saved, setSaved] = useState(false)
  const update = (key, value) => setPreferences(current => ({ ...current, [key]: value }))
  function save(event) {
    event.preventDefault()
    localStorage.setItem('ff-preferences', JSON.stringify(preferences))
    setSaved(true)
  }

  return (
    <main className="section preferences-page">
      <div className="page-heading"><p className="eyebrow">YOUR PROFILE</p><h1>My preferences</h1></div>
      <form className="preferences-card" onSubmit={save}>
        <div className="preference-section"><h2>Style</h2>
          <label>Preferred fit<select value={preferences.fit || ''} onChange={event => update('fit', event.target.value)}><option value="">No preference</option><option>Relaxed</option><option>Regular</option><option>Fitted</option></select></label>
          <label>Favourite colour<input value={preferences.colour || ''} onChange={event => update('colour', event.target.value)} placeholder="Sage, navy, rose..." /></label>
        </div>
        <div className="preference-section"><h2>Shopping</h2>
          <label>Typical size<select value={preferences.size || ''} onChange={event => update('size', event.target.value)}><option value="">Select size</option>{['XS', 'S', 'M', 'L', 'XL', 'XXL'].map(value => <option key={value}>{value}</option>)}</select></label>
          <label>Budget range<select value={preferences.budget || ''} onChange={event => update('budget', event.target.value)}><option value="">No limit</option><option>Under ₹1,000</option><option>₹1,000–2,000</option><option>₹2,000–5,000</option></select></label>
        </div>
        <button className="primary" type="submit">Save preferences</button>
        {saved && <p className="saved-message">Preferences saved on this device.</p>}
      </form>
    </main>
  )
}

function About() {
  return (
    <main className="section static-page">
      <p className="eyebrow">ABOUT FITFUSION AI</p><h1>Style discovery, with privacy by design.</h1>
      <p>FitFusion AI combines browser camera access, pose landmarks and rule-based recommendation tools to help people explore fashion before buying.</p>
      <div className="about-grid">
        <article><h2>How try-on works</h2><p>The app positions simple 2D garment overlays using detected shoulders and hips. It is not photorealistic 3D try-on and cannot accurately predict fabric movement or occlusion.</p></article>
        <article><h2>How AI is described</h2><p>Pose detection uses an open MediaPipe model. Colour and outfit suggestions use transparent browser-based rules, not a trained AI shopping model.</p></article>
        <article><h2>Local privacy</h2><p>Live camera frames, uploaded photos, pose detection and garment overlays stay in your browser. The app does not upload photos to a server.</p></article>
      </div>
    </main>
  )
}

function Privacy() {
  return (
    <main className="section static-page narrow">
      <p className="eyebrow">PRIVACY & HELP</p><h1>Privacy and help</h1>
      <h2>Camera and photo data</h2><p>Live camera frames and uploaded photos are processed in your browser and are not uploaded. Uploaded photos remain in temporary browser memory and are cleared when you remove or replace the photo or refresh the page. MediaPipe downloads its static runtime and pose model files separately; these requests do not include your photos.</p>
      <h2>Stored preferences</h2><p>Favourites and profile preferences are stored in local storage on this device. They do not include photographs or body measurements.</p>
      <h2>Known limitations</h2><ul><li>Virtual try-on uses a 2D overlay and is not photorealistic cloth simulation.</li><li>Lighting, framing, and pose visibility can affect overlay alignment and colour estimates.</li><li>Size guidance is approximate unless a verified brand chart is used.</li></ul>
    </main>
  )
}

function App() {
  return (
    <>
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/try-on" element={<TryOn />} />
        <Route path="/photo" element={<TryOn photoMode />} />
        <Route path="/catalogue" element={<Catalogue />} />
        <Route path="/recommendations" element={<Recommendations />} />
        <Route path="/colours" element={<ColourRecommendations />} />
        <Route path="/size" element={<SizeRecommendation />} />
        <Route path="/outfits" element={<OutfitRecommendations />} />
        <Route path="/preferences" element={<Preferences />} />
        <Route path="/about" element={<><About /><Footer /></>} />
        <Route path="/privacy" element={<><Privacy /><Footer /></>} />
      </Routes>
    </>
  )
}

export default App
