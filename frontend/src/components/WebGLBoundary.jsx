import { Component } from 'react'

// Si le stade 3D plante (WebGL refusé ou perdu), on le retire et la page passe au plan 2D
export class WebGLBoundary extends Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error) {
    console.error('Stade 3D indisponible :', error)
    this.props.onError?.()
  }

  render() {
    return this.state.failed ? null : this.props.children
  }
}
