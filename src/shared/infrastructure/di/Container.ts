import type { IEventBus } from '../../application/IEventBus';
import { InMemoryEventBus } from '../InMemoryEventBus';
import { type IKeyValueStorage, SafeStorageAdapter } from '../LocalStorageAdapter';
import { GetChallengesUseCase } from '../../../modules/challenge/application/GetChallengesUseCase';
import { SetActiveChallengeUseCase } from '../../../modules/challenge/application/SetActiveChallengeUseCase';
import { CreateChallengeUseCase } from '../../../modules/challenge/application/CreateChallengeUseCase';
import { UpdateChallengeSettingsUseCase } from '../../../modules/challenge/application/UpdateChallengeSettingsUseCase';
import { LocalStorageChallengeRepository } from '../../../modules/challenge/infrastructure/LocalStorageChallengeRepository';
import { PaymentProcessorRegistry } from '../../../modules/payment/application/PaymentProcessorRegistry';
import { ProcessPaymentUseCase } from '../../../modules/payment/application/ProcessPaymentUseCase';
import { CashVolunteerProcessor } from '../../../modules/payment/infrastructure/CashVolunteerProcessor';
import { DirectUpiProcessor } from '../../../modules/payment/infrastructure/DirectUpiProcessor';
import { RazorpayGatewayProcessor } from '../../../modules/payment/infrastructure/RazorpayGatewayProcessor';
import { CheckPhoneParticipationUseCase } from '../../../modules/participation/application/CheckPhoneParticipationUseCase';
import { CreateParticipationUseCase } from '../../../modules/participation/application/CreateParticipationUseCase';
import { ListParticipationsUseCase } from '../../../modules/participation/application/ListParticipationsUseCase';
import { ReviewPaymentUseCase } from '../../../modules/participation/application/ReviewPaymentUseCase';
import { UpdateParticipationUseCase } from '../../../modules/participation/application/UpdateParticipationUseCase';
import { LocalStorageParticipationRepository } from '../../../modules/participation/infrastructure/LocalStorageParticipationRepository';
import { GetLeaderboardUseCase } from '../../../modules/leaderboard/application/GetLeaderboardUseCase';
import { ApprovedParticipationLeaderboardCalculator } from '../../../modules/leaderboard/infrastructure/ApprovedParticipationLeaderboardCalculator';
import { LoginAdminUseCase } from '../../../modules/auth/application/LoginAdminUseCase';
import { ManageAdminsUseCase } from '../../../modules/auth/application/ManageAdminsUseCase';
import type { IAuthService } from '../../../modules/auth/domain/IAuthService';
import { LocalAdminAuthService } from '../../../modules/auth/infrastructure/LocalAdminAuthService';
import type { IDocumentGenerator } from '../../../modules/document/domain/IDocumentGenerator';
import { CanvasDocumentGenerator } from '../../../modules/document/infrastructure/CanvasDocumentGenerator';
import { LocalStorageDocumentTemplateRepository } from '../../../modules/document/infrastructure/LocalStorageDocumentTemplateRepository';
import { ManageDocumentTemplatesUseCase } from '../../../modules/document/application/DocumentTemplateUseCases';
import { LocalStorageVolunteerRepository } from '../../../modules/volunteer/infrastructure/LocalStorageVolunteerRepository';
import {
  ListVolunteersUseCase,
  LoginVolunteerUseCase,
  RegisterVolunteerUseCase,
  RemoveVolunteerUseCase,
} from '../../../modules/volunteer/application/VolunteerUseCases';
import { LocalStorageChallengeContentRepository } from '../../../modules/content/infrastructure/LocalStorageChallengeContentRepository';
import {
  AddChallengeContentUseCase,
  ListChallengeContentUseCase,
  RemoveChallengeContentUseCase,
} from '../../../modules/content/application/ContentUseCases';

export interface AppContainer {
  readonly eventBus: IEventBus;
  readonly authService: IAuthService;
  readonly documentGenerator: IDocumentGenerator;
  readonly getChallenges: GetChallengesUseCase;
  readonly setActiveChallenge: SetActiveChallengeUseCase;
  readonly createChallenge: CreateChallengeUseCase;
  readonly updateChallengeSettings: UpdateChallengeSettingsUseCase;
  readonly checkPhoneParticipation: CheckPhoneParticipationUseCase;
  readonly createParticipation: CreateParticipationUseCase;
  readonly updateParticipation: UpdateParticipationUseCase;
  readonly reviewPayment: ReviewPaymentUseCase;
  readonly listParticipations: ListParticipationsUseCase;
  readonly getLeaderboard: GetLeaderboardUseCase;
  readonly loginAdmin: LoginAdminUseCase;
  readonly manageAdmins: ManageAdminsUseCase;
  readonly registerVolunteer: RegisterVolunteerUseCase;
  readonly loginVolunteer: LoginVolunteerUseCase;
  readonly listVolunteers: ListVolunteersUseCase;
  readonly removeVolunteer: RemoveVolunteerUseCase;
  readonly listContent: ListChallengeContentUseCase;
  readonly addContent: AddChallengeContentUseCase;
  readonly removeContent: RemoveChallengeContentUseCase;
  readonly manageTemplates: ManageDocumentTemplatesUseCase;
}

export function createAppContainer(storage: IKeyValueStorage = new SafeStorageAdapter()): AppContainer {
  const eventBus = new InMemoryEventBus();

  const challengeRepo = new LocalStorageChallengeRepository(storage);
  const participationRepo = new LocalStorageParticipationRepository(storage);
  const volunteerRepo = new LocalStorageVolunteerRepository(storage);
  const contentRepo = new LocalStorageChallengeContentRepository(storage);
  const templateRepo = new LocalStorageDocumentTemplateRepository(storage);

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
    createChallenge: new CreateChallengeUseCase(challengeRepo, eventBus),
    updateChallengeSettings: new UpdateChallengeSettingsUseCase(challengeRepo, eventBus),
    checkPhoneParticipation: new CheckPhoneParticipationUseCase(participationRepo),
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
    manageAdmins: new ManageAdminsUseCase(authService),
    registerVolunteer: new RegisterVolunteerUseCase(volunteerRepo, eventBus),
    loginVolunteer: new LoginVolunteerUseCase(volunteerRepo),
    listVolunteers: new ListVolunteersUseCase(volunteerRepo),
    removeVolunteer: new RemoveVolunteerUseCase(volunteerRepo, eventBus),
    listContent: new ListChallengeContentUseCase(contentRepo),
    addContent: new AddChallengeContentUseCase(contentRepo, eventBus),
    removeContent: new RemoveChallengeContentUseCase(contentRepo, eventBus),
    manageTemplates: new ManageDocumentTemplatesUseCase(templateRepo, eventBus),
  };
}
