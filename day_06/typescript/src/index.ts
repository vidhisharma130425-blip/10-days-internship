// Day 6 TypeScript practice: a compact set of typed examples.

// Primitive types and arrays
const traineeName: string = 'Vidhi';
const trainingDay: number = 6;
const isReady: boolean = true;
const topics: string[] = ['TypeScript', 'React', 'APIs'];
const scores: Array<number> = [92, 88, 95];

// Interfaces describe the shape of objects.
interface Contact {
  email: string;
  phone?: string;
}

interface Trainee extends Contact {
  id: number;
  name: string;
  completed: boolean;
}

// Type aliases are useful for reusable unions and object shapes.
type Theme = 'light' | 'dark';
type Result = { ok: true; value: string } | { ok: false; error: string };

enum CourseStatus {
  NotStarted = 'not-started',
  InProgress = 'in-progress',
  Complete = 'complete',
}

const trainee: Trainee = {
  id: 1,
  name: traineeName,
  email: 'vidhi@example.com',
  completed: isReady,
};

// Functions can type parameters, return values, and callbacks.
function formatProgress(completed: number, total: number): string {
  return `${Math.round((completed / total) * 100)}% complete`;
}

const mapNames = (people: Trainee[], formatter: (person: Trainee) => string): string[] =>
  people.map(formatter);

// Classes can implement interfaces and encapsulate behavior.
class Course {
  public status: CourseStatus = CourseStatus.InProgress;

  public constructor(public readonly title: string, private readonly totalLessons: number) {}

  public finish(): void {
    this.status = CourseStatus.Complete;
  }

  public getSummary(completedLessons: number): string {
    return `${this.title}: ${formatProgress(completedLessons, this.totalLessons)}`;
  }
}

// Generics preserve the type of the value passed through a function.
function wrapInArray<T>(value: T): T[] {
  return [value];
}

// Type narrowing using typeof and a discriminated union.
function describeValue(value: string | number): string {
  return typeof value === 'number' ? `Number: ${value}` : `Text: ${value}`;
}

function readResult(result: Result): string {
  if (result.ok) return result.value;
  return `Error: ${result.error}`;
}

// A custom type guard narrows unknown data safely at runtime.
function isTrainee(value: unknown): value is Trainee {
  if (typeof value !== 'object' || value === null) return false;
  const candidate = value as Partial<Trainee>;
  return typeof candidate.id === 'number'
    && typeof candidate.name === 'string'
    && typeof candidate.email === 'string'
    && typeof candidate.completed === 'boolean';
}

const course = new Course('TypeScript foundations', topics.length);
course.finish();

const examples = {
  trainee,
  theme: 'light' as Theme,
  courseStatus: course.status,
  scoreCount: scores.length,
  summary: course.getSummary(3),
  names: mapNames([trainee], (person) => person.name),
  generic: wrapInArray(trainingDay),
  narrowed: [describeValue(trainingDay), describeValue(traineeName)],
  result: readResult({ ok: true, value: 'TypeScript is ready.' }),
  guard: isTrainee(trainee),
};

console.log(examples);
