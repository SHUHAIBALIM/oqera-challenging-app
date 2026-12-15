import { useState, type ChangeEvent, type FormEvent } from 'react';
import {
  Check,
  X,
  Plus,
  Edit3,
  ShieldCheck,
  LogOut,
  Eye,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { ChallengeDTO } from '../../challenge/application/ChallengeDTO';
import type {
  AddChallengeContentUseCase,
  RemoveChallengeContentUseCase,
} from '../../content/application/ContentUseCases';
import type {
  ChallengeContentCategory,
  ChallengeContentItem,
} from '../../content/domain/ChallengeContentItem';
import type { ManageDocumentTemplatesUseCase } from '../../document/application/DocumentTemplateUseCases';
import type {
  DocumentTemplate,
  DocumentTemplateKind,
} from '../../document/domain/DocumentTemplate';
import type { CreateParticipationUseCase } from '../../participation/application/CreateParticipationUseCase';
import type { ParticipationDTO } from '../../participation/application/ParticipationDTO';
import type { ReviewPaymentUseCase } from '../../participation/application/ReviewPaymentUseCase';
import type { UpdateParticipationUseCase } from '../../participation/application/UpdateParticipationUseCase';
import { PaymentStatus } from '../../participation/domain/PaymentStatus';
import { PaymentMethod } from '../../payment/domain/PaymentMethod';
import type {
  RegisterVolunteerUseCase,
  RemoveVolunteerUseCase,
} from '../../volunteer/application/VolunteerUseCases';
import type { VolunteerProps } from '../../volunteer/domain/Volunteer';
import type { AdminUser } from '../domain/AdminUser';

interface AdminDashboardProps {
  admin: AdminUser;
  challenge: ChallengeDTO;
  participations: ParticipationDTO[];
  volunteers: VolunteerProps[];
  contentItems: ChallengeContentItem[];
  templates: DocumentTemplate[];
  createParticipation: CreateParticipationUseCase;
  updateParticipation: UpdateParticipationUseCase;
  reviewPayment: ReviewPaymentUseCase;
  registerVolunteer: RegisterVolunteerUseCase;
  removeVolunteer: RemoveVolunteerUseCase;
  addContent: AddChallengeContentUseCase;
  removeContent: RemoveChallengeContentUseCase;
  manageTemplates: ManageDocumentTemplatesUseCase;
  onOpenDocuments: (entry: ParticipationDTO) => void;
  onLogout: () => void;
  onActionMessage: (msg: string) => void;
}

type AdminTab = 'PAYMENTS' | 'VOLUNTEERS' | 'TEMPLATES' | 'CONTENT';
type StatusFilter = 'ALL' | PaymentStatus;

export function AdminDashboard({
  admin,
  challenge,
  participations,
  volunteers,
  contentItems,
  templates,
  createParticipation,
  updateParticipation,
  reviewPayment,
  registerVolunteer,
  removeVolunteer,
  addContent,
  removeContent,
  manageTemplates,
  onOpenDocuments,
  onLogout,
  onActionMessage,
}: AdminDashboardProps) {
  const [tab, setTab] = useState<AdminTab>('PAYMENTS');
  const [filter, setFilter] = useState<StatusFilter>('ALL');
  const [formOpen, setFormOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<ParticipationDTO | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  // Participant form
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [qtyOrAmount, setQtyOrAmount] = useState('1');
  const [locality, setLocality] = useState('');
  const [ward, setWard] = useState('');
  const [panchayat, setPanchayat] = useState('Kanhangad Municipality');
  const [district, setDistrict] = useState('Kasaragod');
  const [state, setState] = useState('Kerala');
  const [status, setStatus] = useState<PaymentStatus>(PaymentStatus.APPROVED);
  const [formError, setFormError] = useState<string | null>(null);

  // Volunteer form
  const [volName, setVolName] = useState('');
  const [volPhone, setVolPhone] = useState('');
  const [volWard, setVolWard] = useState('');
  const [volLocality, setVolLocality] = useState('');

  // News Feed & Content form
  const [docTitle, setDocTitle] = useState('');
  const [docCategory, setDocCategory] = useState<ChallengeContentCategory>('NEWS');
  const [docSummary, setDocSummary] = useState('');
  const [docBodyText, setDocBodyText] = useState('');
  const [docUrl, setDocUrl] = useState('');
  const [docFileData, setDocFileData] = useState<string | undefined>();
  const [docFileName, setDocFileName] = useState<string | undefined>();

  // Document Template form
  const [tplKind, setTplKind] = useState<DocumentTemplateKind>('POSTER');
  const [tplName, setTplName] = useState('Custom Poster Layout');
  const [tplBg, setTplBg] = useState('#0b0f0e');
  const [tplPrimary, setTplPrimary] = useState('#15803d');
  const [tplAccent, setTplAccent] = useState('#b45309');
  const [headX, setHeadX] = useState(50);
  const [headY, setHeadY] = useState(66);
  const [photoX, setPhotoX] = useState(50);
  const [photoY, setPhotoY] = useState(52);
  const [photoSize, setPhotoSize] = useState(184);
  const [badgeX, setBadgeX] = useState(50);
  const [badgeY, setBadgeY] = useState(77);
  const [tplFooter, setTplFooter] = useState('Join the Challenge');

  const isQty = challenge.type === 'QUANTITY_BASED';

  const openAddForm = () => {
    setEditingEntry(null);
    setName('');
    setPhone('');
    setQtyOrAmount(isQty ? '1' : '500');
    setLocality('');
    setWard('');
    setPanchayat('Kanhangad Municipality');
    setDistrict('Kasaragod');
    setState('Kerala');
    setStatus(PaymentStatus.APPROVED);
    setFormError(null);
    setFormOpen(true);
  };

  const openEditForm = (entry: ParticipationDTO) => {
    setEditingEntry(entry);
    setName(entry.participantName);
    setPhone(entry.phoneNumber);
    setQtyOrAmount(String(isQty ? entry.quantity : entry.amount));
    setLocality(entry.location.locality);
    setWard(entry.location.ward);
    setPanchayat(entry.location.panchayatOrMunicipality);
    setDistrict(entry.location.district);
    setState(entry.location.state);
    setStatus(entry.paymentStatus);
    setFormError(null);
    setFormOpen(true);
  };

  const handleSaveManual = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const parsedNum = Number(qtyOrAmount);
    if (!Number.isFinite(parsedNum) || parsedNum <= 0) {
      setFormError('Quantity / Amount must be positive.');
      return;
    }

    if (editingEntry) {
      const res = await updateParticipation.execute({
        id: editingEntry.id,
        participantName: name,
        phoneNumber: phone,
        quantityOrAmount: parsedNum,
        location: { locality, ward, panchayatOrMunicipality: panchayat, district, state },
        paymentStatus: status,
      });
      if (!res.ok) {
        setFormError(res.error.message);
        return;
      }
      setFormOpen(false);
      onActionMessage(`Updated ${res.value.participantName}`);
      return;
    }

    const res = await createParticipation.execute({
      challengeId: challenge.id,
      participantName: name,
      phoneNumber: phone,
      quantityOrAmount: parsedNum,
      location: { locality, ward, panchayatOrMunicipality: panchayat, district, state },
      paymentMethod: PaymentMethod.CASH_VOLUNTEER,
      isManualEntry: true,
      manualStatusOverride: status,
    });
    if (!res.ok) {
      setFormError(res.error.message);
      return;
    }
    setFormOpen(false);
    onActionMessage(res.value.message);
  };

  const handleReview = async (id: string, decision: 'APPROVE' | 'REJECT') => {
    const res = await reviewPayment.execute({ participationId: id, decision });
    if (res.ok) {
      onActionMessage(`${res.value.participantName}: ${res.value.paymentStatus}`);
    }
  };

  const handleAddVolunteer = async (e: FormEvent) => {
    e.preventDefault();
    const res = await registerVolunteer.execute({
      challengeId: challenge.id,
      name: volName,
      phoneNumber: volPhone,
      ward: volWard,
      locality: volLocality,
      addedBy: 'ADMIN',
    });
    if (!res.ok) {
      onActionMessage(res.error.message);
      return;
    }
    setVolName('');
    setVolPhone('');
    setVolWard('');
    setVolLocality('');
    onActionMessage(`Added volunteer: ${res.value.name}`);
  };

  const handleDocFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setDocFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setDocFileData(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleAddContent = async (e: FormEvent) => {
    e.preventDefault();
    const isMediaFeed = docCategory === 'NEWS' || docCategory === 'IMAGE';
    const res = await addContent.execute({
      challengeId: challenge.id,
      title: docTitle,
      category: docCategory,
      summary: docSummary,
      bodyText: docBodyText || undefined,
      mediaUrl: isMediaFeed ? docFileData || docUrl || undefined : undefined,
      fileDataUrl: !isMediaFeed ? docFileData : undefined,
      fileName: docFileName,
      externalUrl: docUrl || undefined,
      authorOrSource: admin.name,
    });
    if (!res.ok) {
      onActionMessage(res.error.message);
      return;
    }
    setDocTitle('');
    setDocSummary('');
    setDocBodyText('');
    setDocUrl('');
    setDocFileData(undefined);
    setDocFileName(undefined);
    onActionMessage(`Published: ${res.value.title}`);
  };

  const handleSaveTemplate = async (e: FormEvent) => {
    e.preventDefault();
    await manageTemplates.save({
      id: `tpl_${tplKind.toLowerCase()}_${challenge.id}`,
      challengeId: challenge.id,
      kind: tplKind,
      name: tplName,
      backgroundColor: tplBg,
      primaryColor: tplPrimary,
      accentColor: tplAccent,
      headingPlacement: { xPercent: headX, yPercent: headY },
      photoPlacement: { xPercent: photoX, yPercent: photoY, sizePx: photoSize },
      badgePlacement: { xPercent: badgeX, yPercent: badgeY },
      footerText: tplFooter,
    });
    onActionMessage(`Saved ${tplKind} template placement.`);
  };

  const counts = {
    ALL: participations.length,
    PENDING: participations.filter((p) => p.paymentStatus === PaymentStatus.PENDING).length,
    APPROVED: participations.filter((p) => p.paymentStatus === PaymentStatus.APPROVED).length,
    REJECTED: participations.filter((p) => p.paymentStatus === PaymentStatus.REJECTED).length,
  };
  const filtered = participations.filter((p) => filter === 'ALL' || p.paymentStatus === filter);

  const tabs: { id: AdminTab; label: string }[] = [
    { id: 'PAYMENTS', label: 'Payments' },
    { id: 'VOLUNTEERS', label: `Volunteers (${volunteers.length})` },
    { id: 'TEMPLATES', label: 'Templates' },
    { id: 'CONTENT', label: 'Feed & Docs' },
  ];

  return (
    <section id="section-admin" className="app-card" style={{ padding: '18px', borderColor: 'var(--lime)' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '8px',
          paddingBottom: '12px',
          borderBottom: '1px solid var(--border)',
          marginBottom: '12px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <ShieldCheck size={18} color="var(--lime)" />
          <div>
            <h2 style={{ margin: 0, fontSize: '18px' }}>Challenge Admin</h2>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{admin.email}</div>
          </div>
        </div>

        <button type="button" className="btn btn-outline btn-sm" onClick={onLogout}>
          <LogOut size={14} /> Logout
        </button>
      </div>

      <div className="pill-scroll" style={{ marginBottom: '14px' }}>
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`btn btn-sm ${tab === t.id ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'PAYMENTS' && (
        <div style={{ display: 'grid', gap: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
            <div className="pill-scroll">
              {(['ALL', 'PENDING', 'APPROVED', 'REJECTED'] as StatusFilter[]).map((st) => (
                <button
                  key={st}
                  type="button"
                  className={`btn btn-sm ${filter === st ? 'btn-primary' : 'btn-outline'}`}
                  onClick={() => setFilter(st)}
                >
                  {st} ({counts[st]})
                </button>
              ))}
            </div>
            <button type="button" className="btn btn-primary btn-sm" onClick={openAddForm}>
              <Plus size={14} /> Add Entry
            </button>
          </div>

          {formOpen && (
            <form
              onSubmit={handleSaveManual}
              style={{
                background: 'var(--surface-elevated)',
                border: '1px solid var(--border-strong)',
                borderRadius: '10px',
                padding: '12px',
                display: 'grid',
                gap: '10px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong style={{ fontSize: '13.5px' }}>
                  {editingEntry ? 'Edit Entry' : 'Manual Entry'}
                </strong>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => setFormOpen(false)}>
                  <X size={14} />
                </button>
              </div>
              <div className="form-grid-2">
                <input className="input-field" placeholder="Name *" value={name} onChange={(e) => setName(e.target.value)} required />
                <input className="input-field" placeholder="Phone *" value={phone} onChange={(e) => setPhone(e.target.value)} required />
                <input type="number" min={1} className="input-field" value={qtyOrAmount} onChange={(e) => setQtyOrAmount(e.target.value)} required />
                <select className="input-field" value={status} onChange={(e) => setStatus(e.target.value as PaymentStatus)}>
                  <option value={PaymentStatus.APPROVED}>Approved</option>
                  <option value={PaymentStatus.PENDING}>Pending</option>
                  <option value={PaymentStatus.REJECTED}>Rejected</option>
                </select>
                <input className="input-field" placeholder="Locality *" value={locality} onChange={(e) => setLocality(e.target.value)} required />
                <input className="input-field" placeholder="Ward *" value={ward} onChange={(e) => setWard(e.target.value)} required />
              </div>
              {formError && <div style={{ color: 'var(--danger)', fontSize: '12.5px', fontWeight: 700 }}>{formError}</div>}
              <button type="submit" className="btn btn-primary btn-sm">
                {editingEntry ? 'Save Changes' : 'Save Entry'}
              </button>
            </form>
          )}

          <div style={{ display: 'grid', gap: '8px', maxHeight: '380px', overflowY: 'auto' }}>
            {filtered.slice(0, 30).map((item) => (
              <div
                key={item.id}
                style={{
                  border: '1px solid var(--border)',
                  borderRadius: '8px',
                  padding: '10px 12px',
                  background: 'var(--bg)',
                  display: 'grid',
                  gap: '6px',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '13.5px' }}>{item.participantName}</div>
                    <div style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>
                      {item.phoneNumber} • {item.location.ward}, {item.location.locality}
                    </div>
                  </div>
                  <span
                    className={`status-badge ${
                      item.paymentStatus === 'APPROVED'
                        ? 'badge-approved'
                        : item.paymentStatus === 'PENDING'
                        ? 'badge-pending'
                        : 'badge-rejected'
                    }`}
                  >
                    {item.paymentStatus}
                  </span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12.5px' }}>
                  <span style={{ fontWeight: 800, color: 'var(--lime-strong)' }}>
                    ₹{item.amount.toLocaleString('en-IN')} {isQty ? `(${item.quantity})` : ''}
                  </span>
                  <div style={{ display: 'flex', gap: '5px' }}>
                    {item.paymentStatus !== 'APPROVED' && (
                      <button type="button" className="btn btn-success btn-sm" onClick={() => handleReview(item.id, 'APPROVE')}>
                        <Check size={13} />
                      </button>
                    )}
                    {item.paymentStatus !== 'REJECTED' && (
                      <button type="button" className="btn btn-danger btn-sm" onClick={() => handleReview(item.id, 'REJECT')}>
                        <X size={13} />
                      </button>
                    )}
                    {item.screenshotDataUrl && (
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => setPreviewImage(item.screenshotDataUrl ?? null)}>
                        <Eye size={13} />
                      </button>
                    )}
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => onOpenDocuments(item)}>
                      <Sparkles size={13} />
                    </button>
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => openEditForm(item)}>
                      <Edit3 size={13} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'VOLUNTEERS' && (
        <div style={{ display: 'grid', gap: '12px' }}>
          <form onSubmit={handleAddVolunteer} style={{ display: 'grid', gap: '8px' }}>
            <div className="form-grid-2">
              <input className="input-field" placeholder="Volunteer Name *" value={volName} onChange={(e) => setVolName(e.target.value)} required />
              <input className="input-field" placeholder="Phone *" value={volPhone} onChange={(e) => setVolPhone(e.target.value)} required />
              <input className="input-field" placeholder="Ward *" value={volWard} onChange={(e) => setVolWard(e.target.value)} required />
              <input className="input-field" placeholder="Locality *" value={volLocality} onChange={(e) => setVolLocality(e.target.value)} required />
            </div>
            <button type="submit" className="btn btn-primary btn-sm">
              <Plus size={14} /> Add Volunteer
            </button>
          </form>

          <div style={{ display: 'grid', gap: '8px' }}>
            {volunteers.map((v) => (
              <div
                key={v.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '10px 12px',
                  borderRadius: '8px',
                  background: 'var(--bg)',
                  border: '1px solid var(--border)',
                }}
              >
                <div>
                  <div style={{ fontWeight: 700, fontSize: '13.5px' }}>{v.name}</div>
                  <div style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>
                    {v.phoneNumber} • {v.ward}, {v.locality} ({v.addedBy})
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={() => removeVolunteer.execute(v.id)}
                >
                  <Trash2 size={13} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'TEMPLATES' && (
        <div style={{ display: 'grid', gap: '12px' }}>
          <form onSubmit={handleSaveTemplate} style={{ display: 'grid', gap: '10px' }}>
            <div className="form-grid-2">
              <div>
                <label className="field-label">Template Type</label>
                <select
                  className="input-field"
                  value={tplKind}
                  onChange={(e) => setTplKind(e.target.value as DocumentTemplateKind)}
                >
                  <option value="POSTER">Participation Poster</option>
                  <option value="RECEIPT">Payment Receipt</option>
                </select>
              </div>
              <div>
                <label className="field-label">Template Name</label>
                <input className="input-field" value={tplName} onChange={(e) => setTplName(e.target.value)} required />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' }}>
              <div>
                <label className="field-label">BG Color</label>
                <input type="color" className="input-field" value={tplBg} onChange={(e) => setTplBg(e.target.value)} />
              </div>
              <div>
                <label className="field-label">Primary</label>
                <input type="color" className="input-field" value={tplPrimary} onChange={(e) => setTplPrimary(e.target.value)} />
              </div>
              <div>
                <label className="field-label">Accent</label>
                <input type="color" className="input-field" value={tplAccent} onChange={(e) => setTplAccent(e.target.value)} />
              </div>
            </div>

            <div className="form-grid-2">
              <div>
                <label className="field-label">Heading X% / Y%</label>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <input type="number" min={5} max={95} className="input-field" value={headX} onChange={(e) => setHeadX(Number(e.target.value))} />
                  <input type="number" min={5} max={95} className="input-field" value={headY} onChange={(e) => setHeadY(Number(e.target.value))} />
                </div>
              </div>
              <div>
                <label className="field-label">Badge X% / Y%</label>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <input type="number" min={5} max={95} className="input-field" value={badgeX} onChange={(e) => setBadgeX(Number(e.target.value))} />
                  <input type="number" min={5} max={95} className="input-field" value={badgeY} onChange={(e) => setBadgeY(Number(e.target.value))} />
                </div>
              </div>
            </div>

            {tplKind === 'POSTER' && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' }}>
                <div>
                  <label className="field-label">Photo X%</label>
                  <input type="number" min={10} max={90} className="input-field" value={photoX} onChange={(e) => setPhotoX(Number(e.target.value))} />
                </div>
                <div>
                  <label className="field-label">Photo Y%</label>
                  <input type="number" min={10} max={90} className="input-field" value={photoY} onChange={(e) => setPhotoY(Number(e.target.value))} />
                </div>
                <div>
                  <label className="field-label">Size (px)</label>
                  <input type="number" min={80} max={320} className="input-field" value={photoSize} onChange={(e) => setPhotoSize(Number(e.target.value))} />
                </div>
              </div>
            )}

            <div>
              <label className="field-label">Footer Text</label>
              <input className="input-field" value={tplFooter} onChange={(e) => setTplFooter(e.target.value)} />
            </div>

            <button type="submit" className="btn btn-primary btn-sm">
              Save {tplKind} Template
            </button>
          </form>

          <div style={{ display: 'grid', gap: '6px' }}>
            {templates.map((t) => (
              <div
                key={t.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '8px 10px',
                  borderRadius: '8px',
                  background: 'var(--bg)',
                  border: '1px solid var(--border)',
                  fontSize: '12.5px',
                }}
              >
                <span>
                  <strong>{t.kind}</strong>: {t.name}
                </span>
                <button type="button" className="btn btn-danger btn-sm" onClick={() => manageTemplates.remove(t.id)}>
                  <Trash2 size={12} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'CONTENT' && (
        <div style={{ display: 'grid', gap: '12px' }}>
          <form onSubmit={handleAddContent} style={{ display: 'grid', gap: '8px' }}>
            <div className="form-grid-2">
              <input className="input-field" placeholder="Headline / Title *" value={docTitle} onChange={(e) => setDocTitle(e.target.value)} required />
              <select className="input-field" value={docCategory} onChange={(e) => setDocCategory(e.target.value as ChallengeContentCategory)}>
                <option value="NEWS">News Article</option>
                <option value="VIDEO">Video Post (Embed URL)</option>
                <option value="IMAGE">Photo Story</option>
                <option value="BROCHURE">Brochure</option>
                <option value="DOCUMENT">Document</option>
                <option value="GUIDELINE">Guideline</option>
              </select>
            </div>
            <input className="input-field" placeholder="Short Summary / Caption *" value={docSummary} onChange={(e) => setDocSummary(e.target.value)} required />
            <textarea
              className="input-field"
              placeholder="Full article body (optional)"
              rows={2}
              value={docBodyText}
              onChange={(e) => setDocBodyText(e.target.value)}
            />
            <div className="form-grid-2">
              <input className="input-field" placeholder="Video Embed / Image URL (optional)" value={docUrl} onChange={(e) => setDocUrl(e.target.value)} />
              <label className="btn btn-outline btn-sm" style={{ cursor: 'pointer' }}>
                {docFileName ?? 'Upload Image / File'}
                <input type="file" onChange={handleDocFileChange} style={{ display: 'none' }} />
              </label>
            </div>
            <button type="submit" className="btn btn-primary btn-sm">
              <Plus size={14} /> Publish to Feed &amp; Docs
            </button>
          </form>

          <div style={{ display: 'grid', gap: '8px' }}>
            {contentItems.map((c) => (
              <div
                key={c.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '8px 10px',
                  borderRadius: '8px',
                  background: 'var(--bg)',
                  border: '1px solid var(--border)',
                  fontSize: '12.5px',
                }}
              >
                <div>
                  <strong>{c.title}</strong> ({c.category})
                </div>
                <button type="button" className="btn btn-danger btn-sm" onClick={() => removeContent.execute(c.id)}>
                  <Trash2 size={12} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {previewImage && (
        <div className="modal-backdrop" onClick={() => setPreviewImage(null)}>
          <div className="modal-panel" style={{ textAlign: 'center' }}>
            <img src={previewImage} alt="Payment receipt" style={{ maxWidth: '100%', maxHeight: '65vh', borderRadius: '8px' }} />
            <div style={{ marginTop: '12px' }}>
              <button type="button" className="btn btn-outline" onClick={() => setPreviewImage(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
