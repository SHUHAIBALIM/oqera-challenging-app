export interface DomainEvent<TPayload = unknown> {
  readonly eventName: string;
  readonly occurredAt: string;
  readonly payload: TPayload;
}
