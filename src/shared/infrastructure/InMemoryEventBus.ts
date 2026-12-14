import type { DomainEvent } from '../domain/DomainEvent';
import type { DomainEventHandler, IEventBus } from '../application/IEventBus';

export class InMemoryEventBus implements IEventBus {
  private readonly listeners = new Map<string, Set<DomainEventHandler>>();

  public publish<TPayload>(event: DomainEvent<TPayload>): void {
    const handlers = this.listeners.get(event.eventName);
    if (!handlers) return;
    for (const handler of handlers) {
      handler(event);
    }
  }

  public subscribe<TPayload>(eventName: string, handler: DomainEventHandler<TPayload>): () => void {
    const existing = this.listeners.get(eventName) ?? new Set<DomainEventHandler>();
    existing.add(handler as DomainEventHandler);
    this.listeners.set(eventName, existing);

    return () => {
      existing.delete(handler as DomainEventHandler);
    };
  }
}
