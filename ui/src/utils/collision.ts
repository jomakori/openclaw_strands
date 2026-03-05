/**
 * 2D vector/point type.
 */
export interface Point {
  x: number;
  y: number;
}

/**
 * Axis‑aligned bounding box.
 */
export interface BoundingBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * Circle shape.
 */
export interface Circle {
  x: number;
  y: number;
  radius: number;
}

/**
 * Checks if two circles collide.
 */
export function circlesCollide(a: Circle, b: Circle): boolean {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  const distance = Math.sqrt(dx * dx + dy * dy);
  return distance < a.radius + b.radius;
}

/**
 * Checks if a point is inside a circle.
 */
export function pointInCircle(point: Point, circle: Circle): boolean {
  const dx = point.x - circle.x;
  const dy = point.y - circle.y;
  return dx * dx + dy * dy <= circle.radius * circle.radius;
}

/**
 * Checks if two axis‑aligned bounding boxes intersect.
 */
export function boxesCollide(a: BoundingBox, b: BoundingBox): boolean {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}

/**
 * Checks if a point is inside a bounding box.
 */
export function pointInBox(point: Point, box: BoundingBox): boolean {
  return (
    point.x >= box.x &&
    point.x <= box.x + box.width &&
    point.y >= box.y &&
    point.y <= box.y + box.height
  );
}

/**
 * Computes the squared distance between two points (faster than actual distance).
 */
export function distanceSquared(a: Point, b: Point): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return dx * dx + dy * dy;
}

/**
 * Computes the Euclidean distance between two points.
 */
export function distance(a: Point, b: Point): number {
  return Math.sqrt(distanceSquared(a, b));
}

/**
 * Finds the closest point on a circle's circumference to a given point.
 */
export function closestPointOnCircle(point: Point, circle: Circle): Point {
  const dx = point.x - circle.x;
  const dy = point.y - circle.y;
  const dist = Math.sqrt(dx * dx + dy * dy);
  if (dist === 0) return { x: circle.x + circle.radius, y: circle.y };
  const ratio = circle.radius / dist;
  return {
    x: circle.x + dx * ratio,
    y: circle.y + dy * ratio,
  };
}

/**
 * Checks if a circle intersects with a bounding box.
 */
export function circleBoxCollision(circle: Circle, box: BoundingBox): boolean {
  // Find the closest point on the box to the circle center
  const closestX = Math.max(box.x, Math.min(circle.x, box.x + box.width));
  const closestY = Math.max(box.y, Math.min(circle.y, box.y + box.height));
  const dx = circle.x - closestX;
  const dy = circle.y - closestY;
  return dx * dx + dy * dy <= circle.radius * circle.radius;
}

/**
 * Performs simple collision resolution by pushing circle A away from circle B.
 * Modifies circle A's position.
 */
export function resolveCircleCollision(a: Circle, b: Circle): Point {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  const dist = Math.sqrt(dx * dx + dy * dy);
  if (dist === 0) {
    // Random direction to avoid division by zero
    return { x: a.x + 1, y: a.y };
  }
  const overlap = a.radius + b.radius - dist;
  const shiftX = (dx / dist) * overlap * 0.5;
  const shiftY = (dy / dist) * overlap * 0.5;
  return { x: a.x + shiftX, y: a.y + shiftY };
}

/**
 * Performs spatial partitioning using a grid for efficient collision detection.
 * Useful for many moving objects (like tags).
 */
export class SpatialGrid {
  private cellSize: number;
  private grid: Map<string, Set<number>>;
  private objects: Array<{ id: number; x: number; y: number; radius: number }>;

  constructor(cellSize: number) {
    this.cellSize = cellSize;
    this.grid = new Map();
    this.objects = [];
  }

  private key(x: number, y: number): string {
    const cellX = Math.floor(x / this.cellSize);
    const cellY = Math.floor(y / this.cellSize);
    return `${cellX},${cellY}`;
  }

  add(id: number, x: number, y: number, radius: number) {
    this.objects.push({ id, x, y, radius });
    const keys = this.getCellKeys(x, y, radius);
    keys.forEach((key) => {
      if (!this.grid.has(key)) this.grid.set(key, new Set());
      this.grid.get(key)!.add(id);
    });
  }

  remove(id: number) {
    const obj = this.objects.find((o) => o.id === id);
    if (!obj) return;
    const keys = this.getCellKeys(obj.x, obj.y, obj.radius);
    keys.forEach((key) => {
      const set = this.grid.get(key);
      if (set) {
        set.delete(id);
        if (set.size === 0) this.grid.delete(key);
      }
    });
    this.objects = this.objects.filter((o) => o.id !== id);
  }

  update(id: number, x: number, y: number, radius: number) {
    this.remove(id);
    this.add(id, x, y, radius);
  }

  getNearby(x: number, y: number, radius: number): number[] {
    const keys = this.getCellKeys(x, y, radius);
    const nearby = new Set<number>();
    keys.forEach((key) => {
      const set = this.grid.get(key);
      if (set) {
        set.forEach((id) => nearby.add(id));
      }
    });
    return Array.from(nearby);
  }

  private getCellKeys(x: number, y: number, radius: number): string[] {
    const minX = Math.floor((x - radius) / this.cellSize);
    const maxX = Math.floor((x + radius) / this.cellSize);
    const minY = Math.floor((y - radius) / this.cellSize);
    const maxY = Math.floor((y + radius) / this.cellSize);
    const keys: string[] = [];
    for (let cx = minX; cx <= maxX; cx++) {
      for (let cy = minY; cy <= maxY; cy++) {
        keys.push(`${cx},${cy}`);
      }
    }
    return keys;
  }

  clear() {
    this.grid.clear();
    this.objects = [];
  }
}

/**
 * Detects collisions between a set of circles using brute‑force O(n²).
 * Returns an array of colliding pairs [idA, idB].
 */
export function detectCollisions(
  circles: Array<{ id: number; x: number; y: number; radius: number }>,
): Array<[number, number]> {
  const collisions: Array<[number, number]> = [];
  for (let i = 0; i < circles.length; i++) {
    const a = circles[i];
    for (let j = i + 1; j < circles.length; j++) {
      const b = circles[j];
      const dx = a.x - b.x;
      const dy = a.y - b.y;
      const distSq = dx * dx + dy * dy;
      const minDist = a.radius + b.radius;
      if (distSq < minDist * minDist) {
        collisions.push([a.id, b.id]);
      }
    }
  }
  return collisions;
}
