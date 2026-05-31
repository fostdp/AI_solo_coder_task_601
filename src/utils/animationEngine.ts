import { OxygenCarrierParticle, GasBubble } from '../types';

const OXIDIZED_COLOR = { r: 22, g: 93, b: 255 };
const REDUCED_COLOR = { r: 255, g: 125, b: 0 };
const CARBON_COLOR = { r: 30, g: 30, b: 30 };
const SINTERED_COLOR = { r: 128, g: 128, b: 128 };

export class AnimationEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private particles: OxygenCarrierParticle[] = [];
  private bubbles: GasBubble[] = [];
  private width: number = 0;
  private height: number = 0;
  private cycleRate: number = 50;
  private fuelConcentration: number = 50;
  private conversion: number = 1.0;
  private catalystActivity: number = 1.0;
  private carbonDeposition: number = 0;
  private particleIdCounter: number = 0;
  private bubbleIdCounter: number = 0;
  private time: number = 0;
  private coreShellData: Map<number, { coreRadius: number; shellThickness: number }> = new Map();

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.resize();
    this.initParticles(80);
    window.addEventListener('resize', () => this.resize());
  }

  private resize() {
    const rect = this.canvas.getBoundingClientRect();
    this.width = rect.width * window.devicePixelRatio;
    this.height = rect.height * window.devicePixelRatio;
    this.canvas.width = this.width;
    this.canvas.height = this.height;
    this.ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
  }

  private initParticles(count: number) {
    for (let i = 0; i < count; i++) {
      this.addParticle();
    }
  }

  private addParticle() {
    const isInFuel = Math.random() > 0.5;
    const reactorX = isInFuel ? this.width * 0.28 : this.width * 0.72;
    const reactorY = this.height * 0.5;
    const reactorRadius = Math.min(this.width, this.height) * 0.22;
    const angle = Math.random() * Math.PI * 2;
    const dist = Math.random() * reactorRadius * 0.8;

    const id = this.particleIdCounter++;
    this.particles.push({
      id,
      x: reactorX + Math.cos(angle) * dist,
      y: reactorY + Math.sin(angle) * dist,
      vx: (Math.random() - 0.5) * 2,
      vy: (Math.random() - 0.5) * 2,
      radius: 5 + Math.random() * 4,
      oxidationLevel: 1.0,
      currentReactor: isInFuel ? 'fuel' : 'air',
      color: '#165DFF',
      glowIntensity: 0.5 + Math.random() * 0.5,
    });

    this.coreShellData.set(id, {
      coreRadius: 0.8,
      shellThickness: 0.05,
    });
  }

  setParams(cycleRate: number, fuelConcentration: number) {
    this.cycleRate = cycleRate;
    this.fuelConcentration = fuelConcentration;
  }

  setConversion(conversion: number) {
    this.conversion = conversion;
  }

  setCatalystActivity(activity: number) {
    this.catalystActivity = activity;
  }

  setCarbonDeposition(deposition: number) {
    this.carbonDeposition = deposition;
  }

  private lerpColor(color1: { r: number; g: number; b: number }, color2: { r: number; g: number; b: number }, t: number): { r: number; g: number; b: number } {
    return {
      r: Math.round(color1.r + (color2.r - color1.r) * t),
      g: Math.round(color1.g + (color2.g - color1.g) * t),
      b: Math.round(color1.b + (color2.b - color1.b) * t),
    };
  }

  private getParticleGradientColor(oxidationLevel: number, radius: number, maxRadius: number): { r: number; g: number; b: number } {
    const radialFactor = radius / maxRadius;
    const coreOxidation = Math.min(1.0, oxidationLevel + (1 - radialFactor) * 0.3);
    const shellOxidation = Math.max(0.2, oxidationLevel - radialFactor * 0.3);
    const blendedOxidation = coreOxidation * (1 - radialFactor * 0.5) + shellOxidation * radialFactor * 0.5;

    let baseColor = this.lerpColor(REDUCED_COLOR, OXIDIZED_COLOR, blendedOxidation);

    if (this.carbonDeposition > 0.1) {
      const carbonInfluence = this.carbonDeposition * (0.3 + radialFactor * 0.4);
      baseColor = this.lerpColor(baseColor, CARBON_COLOR, carbonInfluence);
    }

    if (this.catalystActivity < 0.8) {
      const sinterInfluence = (1 - this.catalystActivity) * 0.4;
      baseColor = this.lerpColor(baseColor, SINTERED_COLOR, sinterInfluence);
    }

    return baseColor;
  }

  private updateCoreShellData(particleId: number, oxidationLevel: number) {
    const data = this.coreShellData.get(particleId);
    if (!data) return;

    const targetCoreRadius = Math.pow(oxidationLevel, 1 / 3) * 0.9;
    data.coreRadius += (targetCoreRadius - data.coreRadius) * 0.05;
    data.shellThickness = Math.max(0.05, 0.95 - data.coreRadius);
  }

  private updateParticle(particle: OxygenCarrierParticle, dt: number) {
    const baseSpeed = 0.5 + this.cycleRate / 100;
    const fuelReactorX = this.width * 0.28;
    const airReactorX = this.width * 0.72;
    const reactorY = this.height * 0.5;
    const reactorRadius = Math.min(this.width, this.height) * 0.22;

    if (particle.currentReactor === 'fuel') {
      const dx = particle.x - fuelReactorX;
      const dy = particle.y - reactorY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      
      particle.oxidationLevel = Math.max(0.2, this.conversion - (1 - this.conversion) * (dist / reactorRadius));
      
      if (dist > reactorRadius * 0.9 && Math.random() < 0.01 * baseSpeed) {
        particle.currentReactor = 'pipeline';
        particle.vx = 3 * baseSpeed;
        particle.vy = 0;
      } else {
        particle.vx += (Math.random() - 0.5) * 0.3;
        particle.vy += (Math.random() - 0.5) * 0.3;
        const speed = Math.sqrt(particle.vx * particle.vx + particle.vy * particle.vy);
        if (speed > 2) {
          particle.vx = (particle.vx / speed) * 2;
          particle.vy = (particle.vy / speed) * 2;
        }
      }
    } else if (particle.currentReactor === 'air') {
      const dx = particle.x - airReactorX;
      const dy = particle.y - reactorY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      
      particle.oxidationLevel = Math.min(1.0, this.conversion + (1 - dist / reactorRadius) * 0.1);
      
      if (dist > reactorRadius * 0.9 && Math.random() < 0.01 * baseSpeed) {
        particle.currentReactor = 'pipeline';
        particle.vx = -3 * baseSpeed;
        particle.vy = 0;
      } else {
        particle.vx += (Math.random() - 0.5) * 0.3;
        particle.vy += (Math.random() - 0.5) * 0.3;
        const speed = Math.sqrt(particle.vx * particle.vx + particle.vy * particle.vy);
        if (speed > 2) {
          particle.vx = (particle.vx / speed) * 2;
          particle.vy = (particle.vy / speed) * 2;
        }
      }
    } else {
      if (particle.x > airReactorX - reactorRadius * 0.5) {
        particle.currentReactor = 'air';
        particle.x = airReactorX;
        particle.y = reactorY;
      } else if (particle.x < fuelReactorX + reactorRadius * 0.5) {
        particle.currentReactor = 'fuel';
        particle.x = fuelReactorX;
        particle.y = reactorY;
      }
      particle.x += particle.vx * baseSpeed;
    }

    particle.x += particle.vx * dt * 60;
    particle.y += particle.vy * dt * 60;

    this.updateCoreShellData(particle.id, particle.oxidationLevel);

    const baseColor = this.getParticleGradientColor(particle.oxidationLevel, 0.5, 1);
    particle.color = `rgb(${baseColor.r}, ${baseColor.g}, ${baseColor.b})`;
    particle.glowIntensity = 0.3 + particle.oxidationLevel * 0.5 + this.catalystActivity * 0.2;
  }

  private addBubble(reactorType: 'fuel' | 'air') {
    const reactorX = reactorType === 'fuel' ? this.width * 0.28 : this.width * 0.72;
    const reactorRadius = Math.min(this.width, this.height) * 0.22;
    
    const type = reactorType === 'fuel' 
      ? (Math.random() < 0.7 ? 'co2' : 'fuel') 
      : 'o2';

    this.bubbles.push({
      id: this.bubbleIdCounter++,
      x: reactorX + (Math.random() - 0.5) * reactorRadius * 1.2,
      y: this.height * 0.5 + reactorRadius * 0.8,
      radius: 2 + Math.random() * 4,
      type,
      alpha: 0.6 + Math.random() * 0.4,
      speed: 0.5 + Math.random() * 1,
    });
  }

  private updateBubbles(dt: number) {
    const baseRate = (this.cycleRate + this.fuelConcentration) / 200;
    
    if (Math.random() < 0.05 * baseRate) {
      this.addBubble('fuel');
    }
    if (Math.random() < 0.03 * baseRate) {
      this.addBubble('air');
    }

    this.bubbles = this.bubbles.filter(bubble => {
      bubble.y -= bubble.speed * dt * 60;
      bubble.alpha -= dt * 0.3;
      bubble.radius += dt * 0.5;
      return bubble.alpha > 0 && bubble.y > 0;
    });
  }

  private drawReactor(x: number, y: number, radius: number, isFuel: boolean) {
    const ctx = this.ctx;
    
    const outerGlow = ctx.createRadialGradient(x, y, 0, x, y, radius * 2);
    if (isFuel) {
      outerGlow.addColorStop(0, 'rgba(255, 125, 0, 0.15)');
      outerGlow.addColorStop(0.5, 'rgba(255, 125, 0, 0.05)');
      outerGlow.addColorStop(1, 'rgba(255, 125, 0, 0)');
    } else {
      outerGlow.addColorStop(0, 'rgba(22, 93, 255, 0.15)');
      outerGlow.addColorStop(0.5, 'rgba(22, 93, 255, 0.05)');
      outerGlow.addColorStop(1, 'rgba(22, 93, 255, 0)');
    }

    ctx.beginPath();
    ctx.arc(x, y, radius * 2, 0, Math.PI * 2);
    ctx.fillStyle = outerGlow;
    ctx.fill();

    const innerGlow = ctx.createRadialGradient(x, y, radius * 0.5, x, y, radius);
    if (isFuel) {
      innerGlow.addColorStop(0, 'rgba(255, 150, 50, 0.2)');
      innerGlow.addColorStop(1, 'rgba(255, 125, 0, 0.05)');
    } else {
      innerGlow.addColorStop(0, 'rgba(50, 120, 255, 0.2)');
      innerGlow.addColorStop(1, 'rgba(22, 93, 255, 0.05)');
    }

    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = innerGlow;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.strokeStyle = isFuel ? 'rgba(255, 125, 0, 0.6)' : 'rgba(22, 93, 255, 0.6)';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(x, y, radius - 5, 0, Math.PI * 2);
    ctx.strokeStyle = isFuel ? 'rgba(255, 125, 0, 0.3)' : 'rgba(22, 93, 255, 0.3)';
    ctx.lineWidth = 1;
    ctx.setLineDash([5, 5]);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = isFuel ? '#FF7D00' : '#165DFF';
    ctx.font = '14px JetBrains Mono, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(isFuel ? '燃料反应器' : '空气反应器', x, y + radius + 30);
    ctx.font = '11px JetBrains Mono, monospace';
    ctx.fillStyle = '#94A3B8';
    ctx.fillText(isFuel ? '还原反应' : '氧化反应', x, y + radius + 50);
  }

  private drawPipeline() {
    const ctx = this.ctx;
    const fuelReactorX = this.width * 0.28;
    const airReactorX = this.width * 0.72;
    const y = this.height * 0.5;
    const radius = Math.min(this.width, this.height) * 0.22;

    const pipelineGradient1 = ctx.createLinearGradient(fuelReactorX + radius, y, airReactorX - radius, y);
    pipelineGradient1.addColorStop(0, 'rgba(255, 125, 0, 0.4)');
    pipelineGradient1.addColorStop(1, 'rgba(22, 93, 255, 0.2)');

    ctx.beginPath();
    ctx.moveTo(fuelReactorX + radius, y - 12);
    ctx.lineTo(airReactorX - radius, y - 12);
    ctx.strokeStyle = pipelineGradient1;
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.stroke();

    const pipelineGradient2 = ctx.createLinearGradient(airReactorX - radius, y, fuelReactorX + radius, y);
    pipelineGradient2.addColorStop(0, 'rgba(22, 93, 255, 0.4)');
    pipelineGradient2.addColorStop(1, 'rgba(255, 125, 0, 0.2)');

    ctx.beginPath();
    ctx.moveTo(airReactorX - radius, y + 12);
    ctx.lineTo(fuelReactorX + radius, y + 12);
    ctx.strokeStyle = pipelineGradient2;
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.stroke();

    const arrowPos = (fuelReactorX + airReactorX) / 2;
    const arrowGlow1 = ctx.createRadialGradient(arrowPos + 10, y - 12, 0, arrowPos + 10, y - 12, 15);
    arrowGlow1.addColorStop(0, 'rgba(255, 125, 0, 0.5)');
    arrowGlow1.addColorStop(1, 'rgba(255, 125, 0, 0)');
    ctx.fillStyle = arrowGlow1;
    ctx.beginPath();
    ctx.arc(arrowPos + 10, y - 12, 15, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 125, 0, 0.8)';
    ctx.beginPath();
    ctx.moveTo(arrowPos + 14, y - 18);
    ctx.lineTo(arrowPos + 6, y - 12);
    ctx.lineTo(arrowPos + 14, y - 6);
    ctx.fill();

    const arrowGlow2 = ctx.createRadialGradient(arrowPos - 10, y + 12, 0, arrowPos - 10, y + 12, 15);
    arrowGlow2.addColorStop(0, 'rgba(22, 93, 255, 0.5)');
    arrowGlow2.addColorStop(1, 'rgba(22, 93, 255, 0)');
    ctx.fillStyle = arrowGlow2;
    ctx.beginPath();
    ctx.arc(arrowPos - 10, y + 12, 15, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(22, 93, 255, 0.8)';
    ctx.beginPath();
    ctx.moveTo(arrowPos - 14, y + 18);
    ctx.lineTo(arrowPos - 6, y + 12);
    ctx.lineTo(arrowPos - 14, y + 6);
    ctx.fill();
  }

  private drawParticle(particle: OxygenCarrierParticle) {
    const ctx = this.ctx;
    const activityFactor = 0.5 + this.catalystActivity * 0.5;
    const coreShell = this.coreShellData.get(particle.id) || { coreRadius: 0.8, shellThickness: 0.1 };

    const glowRadius = particle.radius * (2 + particle.glowIntensity * activityFactor);
    const glowGradient = ctx.createRadialGradient(
      particle.x, particle.y, 0,
      particle.x, particle.y, glowRadius
    );
    
    const glowColor = this.lerpColor(REDUCED_COLOR, OXIDIZED_COLOR, particle.oxidationLevel);
    glowGradient.addColorStop(0, `rgba(${glowColor.r}, ${glowColor.g}, ${glowColor.b}, ${0.3 * activityFactor})`);
    glowGradient.addColorStop(0.5, `rgba(${glowColor.r}, ${glowColor.g}, ${glowColor.b}, ${0.1 * activityFactor})`);
    glowGradient.addColorStop(1, `rgba(${glowColor.r}, ${glowColor.g}, ${glowColor.b}, 0)`);

    ctx.beginPath();
    ctx.arc(particle.x, particle.y, glowRadius, 0, Math.PI * 2);
    ctx.fillStyle = glowGradient;
    ctx.fill();

    const shellColor = this.getParticleGradientColor(particle.oxidationLevel, 0.8, 1);
    const coreColor = this.getParticleGradientColor(Math.min(1.0, particle.oxidationLevel + 0.2), 0.2, 1);

    ctx.beginPath();
    ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
    ctx.fillStyle = `rgb(${shellColor.r}, ${shellColor.g}, ${shellColor.b})`;
    ctx.fill();

    const coreRadiusPx = particle.radius * coreShell.coreRadius;
    if (coreRadiusPx > 1) {
      const coreGradient = ctx.createRadialGradient(
        particle.x - particle.radius * 0.2, particle.y - particle.radius * 0.2, 0,
        particle.x, particle.y, coreRadiusPx
      );
      coreGradient.addColorStop(0, `rgba(${Math.min(255, coreColor.r + 50)}, ${Math.min(255, coreColor.g + 50)}, ${Math.min(255, coreColor.b + 50)}, 0.8)`);
      coreGradient.addColorStop(1, `rgb(${coreColor.r}, ${coreColor.g}, ${coreColor.b})`);

      ctx.beginPath();
      ctx.arc(particle.x, particle.y, coreRadiusPx, 0, Math.PI * 2);
      ctx.fillStyle = coreGradient;
      ctx.fill();
    }

    if (this.carbonDeposition > 0.1) {
      const carbonSpotCount = Math.floor(this.carbonDeposition * 10);
      for (let i = 0; i < carbonSpotCount; i++) {
        const angle = (i / carbonSpotCount) * Math.PI * 2 + particle.id * 0.5 + this.time * 0.1;
        const spotRadius = particle.radius * (0.15 + Math.random() * 0.15) * this.carbonDeposition;
        const spotDist = particle.radius * (0.4 + Math.random() * 0.5);
        const sx = particle.x + Math.cos(angle) * spotDist;
        const sy = particle.y + Math.sin(angle) * spotDist;
        
        ctx.beginPath();
        ctx.arc(sx, sy, spotRadius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(20, 20, 20, ${0.5 + this.carbonDeposition * 0.3})`;
        ctx.fill();
      }
    }

    if (this.catalystActivity < 0.75) {
      const sinterEffect = (0.75 - this.catalystActivity) * 0.6;
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, particle.radius * 0.85, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(100, 100, 100, ${sinterEffect})`;
      ctx.fill();
    }

    const highlightGradient = ctx.createRadialGradient(
      particle.x - particle.radius * 0.3, particle.y - particle.radius * 0.3, 0,
      particle.x - particle.radius * 0.3, particle.y - particle.radius * 0.3, particle.radius * 0.5
    );
    highlightGradient.addColorStop(0, `rgba(255, 255, 255, ${0.5 * activityFactor})`);
    highlightGradient.addColorStop(1, 'rgba(255, 255, 255, 0)');

    ctx.beginPath();
    ctx.arc(particle.x - particle.radius * 0.3, particle.y - particle.radius * 0.3, particle.radius * 0.5, 0, Math.PI * 2);
    ctx.fillStyle = highlightGradient;
    ctx.fill();
  }

  private drawBubble(bubble: GasBubble) {
    const ctx = this.ctx;
    let color = '';
    
    switch (bubble.type) {
      case 'co2': 
        const co2Gradient = ctx.createRadialGradient(bubble.x, bubble.y, 0, bubble.x, bubble.y, bubble.radius);
        co2Gradient.addColorStop(0, `rgba(150, 150, 150, ${bubble.alpha})`);
        co2Gradient.addColorStop(1, `rgba(80, 80, 80, ${bubble.alpha * 0.5})`);
        ctx.beginPath();
        ctx.arc(bubble.x, bubble.y, bubble.radius, 0, Math.PI * 2);
        ctx.fillStyle = co2Gradient;
        ctx.fill();
        return;
      case 'o2': 
        color = `rgba(22, 93, 255, ${bubble.alpha})`; 
        break;
      case 'fuel': 
        color = `rgba(255, 125, 0, ${bubble.alpha})`; 
        break;
    }

    ctx.beginPath();
    ctx.arc(bubble.x, bubble.y, bubble.radius, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(bubble.x - bubble.radius * 0.3, bubble.y - bubble.radius * 0.3, bubble.radius * 0.3, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255, 255, 255, ${bubble.alpha * 0.5})`;
    ctx.fill();
  }

  private drawBackground() {
    const ctx = this.ctx;
    const canvasWidth = this.width / window.devicePixelRatio;
    const canvasHeight = this.height / window.devicePixelRatio;

    const bgGradient = ctx.createRadialGradient(
      canvasWidth / 2, canvasHeight / 2, 0,
      canvasWidth / 2, canvasHeight / 2, canvasWidth * 0.8
    );
    bgGradient.addColorStop(0, '#1E293B');
    bgGradient.addColorStop(0.7, '#0F172A');
    bgGradient.addColorStop(1, '#020617');
    
    ctx.fillStyle = bgGradient;
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.02)';
    ctx.lineWidth = 1;
    const gridSize = 25;
    for (let x = 0; x < canvasWidth; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvasHeight);
      ctx.stroke();
    }
    for (let y = 0; y < canvasHeight; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvasWidth, y);
      ctx.stroke();
    }

    const centerX = canvasWidth / 2;
    const centerY = canvasHeight / 2;
    const vignetteGradient = ctx.createRadialGradient(
      centerX, centerY, Math.min(canvasWidth, canvasHeight) * 0.3,
      centerX, centerY, Math.max(canvasWidth, canvasHeight) * 0.7
    );
    vignetteGradient.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vignetteGradient.addColorStop(1, 'rgba(0, 0, 0, 0.4)');
    ctx.fillStyle = vignetteGradient;
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);
  }

  render(dt: number) {
    this.time += dt;
    const canvasWidth = this.width / window.devicePixelRatio;
    const canvasHeight = this.height / window.devicePixelRatio;
    const reactorRadius = Math.min(canvasWidth, canvasHeight) * 0.22;

    this.drawBackground();
    this.drawPipeline();
    this.drawReactor(canvasWidth * 0.28, canvasHeight * 0.5, reactorRadius, true);
    this.drawReactor(canvasWidth * 0.72, canvasHeight * 0.5, reactorRadius, false);

    for (const particle of this.particles) {
      this.updateParticle(particle, dt);
      this.drawParticle(particle);
    }

    this.updateBubbles(dt);
    for (const bubble of this.bubbles) {
      this.drawBubble(bubble);
    }
  }
}
