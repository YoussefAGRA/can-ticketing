// Le navigateur sait-il afficher de la 3D (WebGL) ? Testé une seule fois.
let available

export function webglAvailable() {
  if (available === undefined) {
    try {
      const canvas = document.createElement('canvas')
      const gl = canvas.getContext('webgl2') || canvas.getContext('webgl')
      available = Boolean(gl)
      // le contexte de test est rendu tout de suite au navigateur
      gl?.getExtension('WEBGL_lose_context')?.loseContext()
    } catch {
      available = false
    }
  }
  return available
}
