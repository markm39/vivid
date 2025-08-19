import type { VividObject, Animation, AnimationOptions } from '../types.js'
import { generateId } from '../utils.js'

export interface DrawTextOptions extends AnimationOptions {
  direction?: 'forward' | 'backward' | 'center-out' | 'random'
  charDelay?: number
}

export class DrawText implements Animation {
  id: string
  duration: number
  completed: boolean = false
  
  private textObject: any // Should be Text object
  private startTime: number = 0
  private options: DrawTextOptions
  private originalText: string = ''
  private charactersToShow: number = 0
  private totalCharacters: number = 0
  private charOrder: number[] = []
  private hasStarted: boolean = false

  constructor(textObject: VividObject, options: DrawTextOptions = {}) {
    this.id = generateId()
    this.textObject = textObject
    this.duration = options.duration ?? 1
    this.options = {
      direction: 'forward',
      charDelay: 0.05,
      ...options
    }
  }

  start(): void {
    if (this.hasStarted) return
    this.hasStarted = true
    this.startTime = Date.now()
    this.completed = false
    
    // Get original text if it's a Text object
    if ('getText' in this.textObject) {
      this.originalText = this.textObject.getText()
    } else if ('getExpression' in this.textObject) {
      this.originalText = this.textObject.getExpression()
    } else if ('text' in this.textObject) {
      this.originalText = this.textObject.text
    }
    
    this.totalCharacters = this.originalText.length
    this.charactersToShow = 0
    
    // Create character drawing order based on direction
    this.setupCharacterOrder()
    
    // Start with empty text
    this.updateDisplayedText('')
  }

  private setupCharacterOrder(): void {
    this.charOrder = []
    
    switch (this.options.direction) {
      case 'backward':
        for (let i = this.totalCharacters - 1; i >= 0; i--) {
          this.charOrder.push(i)
        }
        break
      case 'center-out':
        const center = Math.floor(this.totalCharacters / 2)
        this.charOrder.push(center)
        for (let i = 1; i <= Math.max(center, this.totalCharacters - center - 1); i++) {
          if (center - i >= 0) this.charOrder.push(center - i)
          if (center + i < this.totalCharacters) this.charOrder.push(center + i)
        }
        break
      case 'random':
        for (let i = 0; i < this.totalCharacters; i++) {
          this.charOrder.push(i)
        }
        // Shuffle the array
        for (let i = this.charOrder.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1))
          ;[this.charOrder[i], this.charOrder[j]] = [this.charOrder[j], this.charOrder[i]]
        }
        break
      case 'forward':
      default:
        for (let i = 0; i < this.totalCharacters; i++) {
          this.charOrder.push(i)
        }
        break
    }
  }

  private updateDisplayedText(newText: string): void {
    if ('setText' in this.textObject) {
      this.textObject.setText(newText)
    } else if ('setExpression' in this.textObject) {
      this.textObject.setExpression(newText)
    } else if ('text' in this.textObject) {
      this.textObject.text = newText
    }
  }

  update(deltaTime: number): void {
    if (this.completed) return
    if (!this.hasStarted) {
      this.start()
    }

    const elapsed = (Date.now() - this.startTime) / 1000
    const progress = Math.min(elapsed / this.duration, 1)
    
    // Calculate how many characters should be shown
    const targetChars = Math.floor(progress * this.totalCharacters)
    
    if (targetChars !== this.charactersToShow) {
      this.charactersToShow = targetChars
      
      // Build the text with revealed characters
      const revealedChars = new Array(this.totalCharacters).fill(' ')
      
      for (let i = 0; i < this.charactersToShow; i++) {
        const charIndex = this.charOrder[i]
        revealedChars[charIndex] = this.originalText[charIndex]
      }
      
      this.updateDisplayedText(revealedChars.join(''))
    }

    if (progress >= 1) {
      this.updateDisplayedText(this.originalText)
      this.completed = true
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    // DrawText animation doesn't render directly
  }

  reset(): void {
    this.completed = false
    this.hasStarted = false
    this.startTime = 0
    this.charactersToShow = 0
    this.updateDisplayedText('')
  }
}

export class EraseText implements Animation {
  id: string
  duration: number
  completed: boolean = false
  
  private textObject: any
  private startTime: number = 0
  private options: DrawTextOptions
  private originalText: string = ''
  private hasStarted: boolean = false

  constructor(textObject: VividObject, options: DrawTextOptions = {}) {
    this.id = generateId()
    this.textObject = textObject
    this.duration = options.duration ?? 1
    this.options = {
      direction: 'backward',
      ...options
    }
  }

  start(): void {
    if (this.hasStarted) return
    this.hasStarted = true
    this.startTime = Date.now()
    this.completed = false
    
    if ('getText' in this.textObject) {
      this.originalText = this.textObject.getText()
    } else if ('getExpression' in this.textObject) {
      this.originalText = this.textObject.getExpression()
    } else if ('text' in this.textObject) {
      this.originalText = this.textObject.text
    }
  }

  update(deltaTime: number): void {
    if (this.completed) return
    if (!this.hasStarted) {
      this.start()
    }

    const elapsed = (Date.now() - this.startTime) / 1000
    const progress = Math.min(elapsed / this.duration, 1)
    
    // Calculate remaining characters
    const remainingChars = Math.floor((1 - progress) * this.originalText.length)
    const currentText = this.originalText.substring(0, remainingChars)
    
    if ('setText' in this.textObject) {
      this.textObject.setText(currentText)
    } else if ('setExpression' in this.textObject) {
      this.textObject.setExpression(currentText)
    } else if ('text' in this.textObject) {
      this.textObject.text = currentText
    }

    if (progress >= 1) {
      this.completed = true
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    // EraseText animation doesn't render directly
  }

  reset(): void {
    this.completed = false
    this.hasStarted = false
    this.startTime = 0
    
    if ('setText' in this.textObject) {
      this.textObject.setText(this.originalText)
    } else if ('setExpression' in this.textObject) {
      this.textObject.setExpression(this.originalText)
    } else if ('text' in this.textObject) {
      this.textObject.text = this.originalText
    }
  }
}