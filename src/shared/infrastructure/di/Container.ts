import type { IEventBus } from '../../application/IEventBus';
import { InMemoryEventBus } from '../InMemoryEventBus';
import { type IKeyValueStorage, SafeStorageAdapter } from '../LocalStorageAdapter';
import { GetChallengesUseCase } from '../../../modules/challenge/application/GetChallengesUseCase';
import { SetActiveChallengeUseCase } from '../../../modules/challenge/application/SetActiveChallengeUseCase';
import { LocalStorageChallengeRepository } from '../../../modules/challenge/infrastructure/LocalStorageChallengeRepository';
import { PaymentProcessorRegistry } from '../../../modules/payment/application/PaymentProcessorRegistry';
import { ProcessPaymentUseCase } from '../../../modules/payment/application/ProcessPaymentUseCase';
import { CashVolunteerProcessor } from '../../../modules/payment/infrastructure/CashVolunteerProcessor';
import { DirectUpiProcessor } from '../../../modules/payment/infrastructure/DirectUpiProcessor';
import { RazorpayGatewayProcessor } from '../../../modules/payment/infrastructure/RazorpayGatewayProcessor';
import { CreateParticipationUseCase } from '../../../modules/participation/application/CreateParticipationUseCase';
import { ListParticipationsUseCase } from '../../../modules/participation/application/ListParticipationsUseCase';
import { ReviewPaymentUseCase } from '../../../modules/participation/application/ReviewPaymentUseCase';
import { UpdateParticipationUseCase } from '../../../modules/participation/application/UpdateParticipationUseCase';
import { LocalStorageParticipationRepository } from '../../../modules/participation/infrastructure/LocalStorageParticipationRepository';
import { GetLeaderboardUseCase } from '../../../modules/leaderboard/application/GetLeaderboardUseCase';
import { ApprovedParticipationLeaderboardCalculator } from '../../../modules/leaderboard/infrastructure/ApprovedParticipationLeaderboardCalculator';
import { LoginAdminUseCase } from '../../../modules/auth/application/LoginAdminUseCase';
import type { IAuthService } from '../../../modules/auth/domain/IAuthService';
import { LocalAdminAuthService } from '../../../modules/auth/infrastructure/LocalAdminAuthService';
import type { IDocumentGenerator } from '../../../modules/document/domain/IDocumentGenerator';
import { CanvasDocumentGenerator } from '../../../modules/document/infrastructure/CanvasDocumentGenerator';

export interface AppContainer {
  readonly eventBus: IEventBus;
  readonly authService: IAuthService;
  readonly documentGenerator: IDocumentGenerator;
  readonly getChallenges: GetChallengesUseCase;
  readonly setActiveChallenge: SetActiveChallengeUseCase;
  readonly createParticipation: CreateParticipationUseCase;
  readonly updateParticipation: UpdateParticipationUseCase;
  readonly reviewPayment: ReviewPaymentUseCase;
  readonly listParticipations: ListParticipationsUseCase;
  readonly getLeaderboard: GetLeaderboardUseCase;
  readonly loginAdmin: LoginAdminUseCase;
}

export function createAppContainer(storage: IKeyValueStorage = new SafeStorageAdapter()): AppContainer {
  const eventBus = new InMemoryEventBus();

  const challengeRepo = new LocalStorageChallengeRepository(storage);
  const participationRepo = new LocalStorageParticipationRepository(storage);

  const paymentRegistry = new PaymentProcessorRegistry([
    new RazorpayGatewayProcessor(),
    new DirectUpiProcessor(),
    new CashVolunteerProcessor(),
  ]);
  const processPayment = new ProcessPaymentUseCase(paymentRegistry);

  const leaderboardCalculator = new ApprovedParticipationLeaderboardCalculator();
  const authService = new LocalAdminAuthService(storage);
  const documentGenerator = new CanvasDocumentGenerator();

  return {
    eventBus,
    authService,
    documentGenerator,
    getChallenges: new GetChallengesUseCase(challengeRepo, participationRepo),
    setActiveChallenge: new SetActiveChallengeUseCase(challengeRepo, eventBus),
    createParticipation: new CreateParticipationUseCase(
      challengeRepo,
      participationRepo,
      processPayment,
      eventBus
    ),
    updateParticipation: new UpdateParticipationUseCase(challengeRepo, participationRepo, eventBus),
    reviewPayment: new ReviewPaymentUseCase(participationRepo, eventBus),
    listParticipations: new ListParticipationsUseCase(participationRepo),
    getLeaderboard: new GetLeaderboardUseCase(participationRepo, leaderboardCalculator),
    loginAdmin: new LoginAdminUseCase(authService),
  };
}
