import { TagStat } from "../../types";

export interface TagNode {
  tag: string;
  count: number;
  x: number;
  y: number;
  radius: number;
  fontSize: number;
}

export interface LayoutOptions {
  width: number;
  height: number;
  padding?: number;
  minRadius?: number;
  maxRadius?: number;
  spiralStep?: number;
  maxIterations?: number;
}

/**
 * Compute tag positions using spiral placement with collision avoidance.
 * Tags are sized logarithmically based on count.
 */
export function layoutTags(tags: TagStat[], options: LayoutOptions): TagNode[] {
  const {
    width,
    height,
    padding = 20,
    minRadius = 20,
    maxRadius = 80,
    spiralStep = 5,
    maxIterations = 500,
  } = options;

  // Sort tags by count descending
  const sorted = [...tags].sort((a, b) => b.count - a.count);
  const maxCount = sorted[0]?.count || 1;
  const minCount = sorted[sorted.length - 1]?.count || 1;

  const nodes: TagNode[] = [];
  const placedBounds: { x: number; y: number; radius: number }[] = [];

  for (const tag of sorted) {
    // Compute radius based on logarithmic scale
    const radius = computeRadius(
      tag.count,
      minCount,
      maxCount,
      minRadius,
      maxRadius,
    );
    const fontSize = Math.max(10, Math.min(radius / 2, 16));

    // Find position using spiral search
    let position = findPosition(
      radius,
      width,
      height,
      padding,
      spiralStep,
      maxIterations,
      placedBounds,
    );

    // If no position found, fallback to random position (should rarely happen)
    if (!position) {
      position = {
        x: padding + Math.random() * (width - 2 * padding),
        y: padding + Math.random() * (height - 2 * padding),
      };
    }

    const node: TagNode = {
      tag: tag.tag,
      count: tag.count,
      x: position.x,
      y: position.y,
      radius,
      fontSize,
    };

    nodes.push(node);
    placedBounds.push({ x: node.x, y: node.y, radius: node.radius + padding });
  }

  return nodes;
}

/**
 * Compute radius logarithmically between min and max.
 */
function computeRadius(
  count: number,
  minCount: number,
  maxCount: number,
  minRadius: number,
  maxRadius: number,
): number {
  if (maxCount === minCount) return (minRadius + maxRadius) / 2;
  const logCount = Math.log(count);
  const logMin = Math.log(minCount);
  const logMax = Math.log(maxCount);
  const normalized = (logCount - logMin) / (logMax - logMin);
  return minRadius + normalized * (maxRadius - minRadius);
}

/**
 * Spiral search for a position that does not collide with existing bounds.
 */
function findPosition(
  radius: number,
  width: number,
  height: number,
  padding: number,
  spiralStep: number,
  maxIterations: number,
  placedBounds: { x: number; y: number; radius: number }[],
): { x: number; y: number } | null {
  const centerX = width / 2;
  const centerY = height / 2;
  const safeRadius = radius + padding;

  for (let i = 0; i < maxIterations; i++) {
    const angle = i * 0.5; // radians
    const distance = spiralStep * Math.sqrt(i);
    const x = centerX + distance * Math.cos(angle);
    const y = centerY + distance * Math.sin(angle);

    // Ensure within canvas bounds
    if (
      x - safeRadius < 0 ||
      x + safeRadius > width ||
      y - safeRadius < 0 ||
      y + safeRadius > height
    ) {
      continue;
    }

    // Check collision with existing nodes
    let collision = false;
    for (const bound of placedBounds) {
      const dx = x - bound.x;
      const dy = y - bound.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      if (distance < safeRadius + bound.radius) {
        collision = true;
        break;
      }
    }

    if (!collision) {
      return { x, y };
    }
  }

  return null;
}

/**
 * Utility to detect collisions between two circles.
 */
export function circlesCollide(
  x1: number,
  y1: number,
  r1: number,
  x2: number,
  y2: number,
  r2: number,
): boolean {
  const dx = x1 - x2;
  const dy = y1 - y2;
  const distance = Math.sqrt(dx * dx + dy * dy);
  return distance < r1 + r2;
}
