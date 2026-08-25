

## Coding Guidelines (SOLID)

Follow these rules for all new code and refactoring:

1. **Single Responsibility Principle (SRP)**
	- Each class/module/function should have one clear reason to change.
	- Split large files or functions into focused units.
	- Keep business logic separate from I/O, UI, persistence, and configuration.

2. **Open/Closed Principle (OCP)**
	- Prefer extension over modification.
	- Add new behavior using interfaces, composition, strategy/policy objects, or plugins.
	- Avoid editing stable core logic when introducing variants.

3. **Liskov Substitution Principle (LSP)**
	- Subtypes must be safely replaceable for their base types.
	- Do not strengthen preconditions or weaken postconditions in overrides.
	- Keep inherited behavior predictable; avoid surprise exceptions or side effects.

4. **Interface Segregation Principle (ISP)**
	- Expose small, purpose-specific interfaces.
	- Avoid “fat” interfaces that force unused methods.
	- Design APIs around consumer needs.

5. **Dependency Inversion Principle (DIP)**
	- Depend on abstractions, not concrete implementations.
	- Inject dependencies via constructors or function parameters.
	- Isolate infrastructure concerns (DB, network, filesystem) behind interfaces/adapters.

## Implementation Practices

- Keep functions short and intention-revealing.
- Use clear naming for classes, methods, and variables.
- Minimize coupling; maximize cohesion.
- Prefer composition over inheritance unless inheritance is clearly justified.
- Add or update tests when behavior changes.
- Include concise comments only for non-obvious decisions.

## Review Checklist

- Does each unit have a single responsibility?
- Can new behavior be added without modifying stable code?
- Are abstractions used at boundaries and dependency seams?
- Are interfaces focused and minimal?
- Can implementations be substituted without breaking callers?