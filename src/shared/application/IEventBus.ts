import type { DomainEvent } from '../domain/DomainEvent';

export type DomainEventHandler<TPayload = unknown> = (event: DomainEvent<TPayload>) => void;

export interface IEventBus {
  publish<TPayload>(event: DomainEvent<TPayload>): void;
  subscribe<TPayload>(eventName: string, handler: DomainEventHandler<TPayload>): () => void;
}
