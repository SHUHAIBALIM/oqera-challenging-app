import type { ChallengeDTO } from '../../challenge/application/ChallengeDTO';
import type { ParticipationDTO } from '../../participation/application/ParticipationDTO';
import type { DocumentTemplate } from '../domain/DocumentTemplate';
import type { IDocumentGenerator } from '../domain/IDocumentGenerator';

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.closePath();
}

export class CanvasDocumentGenerator implements IDocumentGenerator {
  public async generateReceiptDataUrl(
    challenge: ChallengeDTO,
    participation: ParticipationDTO,
    template?: DocumentTemplate | null
  ): Promise<string> {
    const canvas = document.createElement('canvas');
    canvas.width = 900;
    canvas.height = 1120;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context unavailable');

    const bgColor = template?.backgroundColor ?? '#f8fafc';
    const primary = template?.primaryColor ?? '#16a34a';
    const accent = template?.accentColor ?? '#d97706';
    const headX = Math.round(((template?.headingPlacement.xPercent ?? 6) / 100) * 900);
    const headY = Math.round(((template?.headingPlacement.yPercent ?? 11) / 100) * 1120);
    const badgeX = Math.round(((template?.badgePlacement.xPercent ?? 78) / 100) * 900);
    const badgeY = Math.round(((template?.badgePlacement.yPercent ?? 7) / 100) * 1120);

    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Clean top bar
    ctx.fillStyle = primary;
    ctx.fillRect(0, 0, 900, 14);

    ctx.fillStyle = primary;
    ctx.font = '700 20px Inter, sans-serif';
    ctx.fillText(challenge.organizationName, headX, Math.max(54, headY - 46));

    ctx.fillStyle = '#0f172a';
    ctx.font = '800 34px Inter, sans-serif';
    ctx.fillText('OFFICIAL PAYMENT RECEIPT', headX, headY);

    ctx.fillStyle = accent;
    ctx.font = '600 19px Inter, sans-serif';
    ctx.fillText(challenge.title, headX, headY + 38);

    // Status pill
    const isApproved = participation.paymentStatus === 'APPROVED';
    ctx.fillStyle = isApproved ? '#dcfce7' : '#fef3c7';
    drawRoundedRect(ctx, badgeX - 102, badgeY - 24, 204, 46, 23);
    ctx.fill();
    ctx.fillStyle = isApproved ? '#15803d' : '#b45309';
    ctx.font = '800 18px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(participation.paymentStatus, badgeX, badgeY + 6);
    ctx.textAlign = 'left';

    // Card body
    ctx.fillStyle = '#ffffff';
    drawRoundedRect(ctx, 48, 230, 804, 740, 22);
    ctx.fill();
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Amount highlight
    ctx.fillStyle = '#f8fafc';
    drawRoundedRect(ctx, 80, 266, 740, 126, 16);
    ctx.fill();

    ctx.fillStyle = '#64748b';
    ctx.font = '700 16px Inter, sans-serif';
    ctx.fillText('TOTAL CONTRIBUTION', 112, 306);

    ctx.fillStyle = primary;
    ctx.font = '800 44px Inter, sans-serif';
    const qtySuffix =
      challenge.type === 'QUANTITY_BASED'
        ? `  (${participation.quantity} ${challenge.unitLabel})`
        : '';
    ctx.fillText(`₹${participation.amount.toLocaleString('en-IN')}${qtySuffix}`, 112, 366);

    const rows: [string, string][] = [
      ['Receipt ID', participation.id],
      ['Transaction Ref', participation.transactionRef ?? '—'],
      ['Participant', participation.participantName],
      ['Phone', participation.phoneNumber],
      [
        'Location',
        `${participation.location.ward}, ${participation.location.locality}, ${participation.location.panchayatOrMunicipality}`,
      ],
      ['District / State', `${participation.location.district}, ${participation.location.state}`],
      ['Payment Method', participation.paymentMethod.replace('_', ' ')],
      ['Date', new Date(participation.createdAt).toLocaleString('en-IN')],
    ];

    let y = 448;
    for (const [label, value] of rows) {
      ctx.fillStyle = '#64748b';
      ctx.font = '600 17px Inter, sans-serif';
      ctx.fillText(label, 84, y);

      ctx.fillStyle = '#0f172a';
      ctx.font = '700 17px Inter, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(value, 816, y);
      ctx.textAlign = 'left';

      ctx.strokeStyle = '#f1f5f9';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(84, y + 18);
      ctx.lineTo(816, y + 18);
      ctx.stroke();

      y += 60;
    }

    ctx.fillStyle = '#64748b';
    ctx.font = '600 17px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(
      `${template?.footerText || 'Official Receipt'}  •  /${challenge.shortCode}`,
      450,
      1040
    );

    return canvas.toDataURL('image/png');
  }

  public async generateParticipationPosterDataUrl(
    challenge: ChallengeDTO,
    participation: ParticipationDTO,
    photoDataUrl?: string,
    template?: DocumentTemplate | null
  ): Promise<string> {
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1350;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context unavailable');

    const bgColor = template?.backgroundColor ?? '#0b0f0e';
    const primary = template?.primaryColor ?? '#a3e635';
    const accent = template?.accentColor ?? '#facc15';

    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, 1080, 1350);

    // Optional custom background or challenge banner
    const bannerSrc =
      template?.customBackgroundUrl ??
      (challenge.posterUrl
        ? `${import.meta.env.BASE_URL}${challenge.posterUrl.replace(/^\/+/, '')}`
        : undefined);

    if (bannerSrc) {
      try {
        const posterImg = await loadImage(bannerSrc);
        ctx.save();
        drawRoundedRect(ctx, 64, 64, 952, 420, 22);
        ctx.clip();
        const scale = Math.max(952 / posterImg.width, 420 / posterImg.height);
        const w = posterImg.width * scale;
        const h = posterImg.height * scale;
        ctx.drawImage(posterImg, 64 + (952 - w) / 2, 64 + (420 - h) / 2, w, h);
        ctx.restore();
      } catch {
        // Fallback if banner fails to load
      }
    }

    ctx.strokeStyle = primary;
    ctx.lineWidth = 6;
    drawRoundedRect(ctx, 32, 32, 1016, 1286, 30);
    ctx.stroke();

    // Card surface
    ctx.fillStyle = '#ffffff';
    drawRoundedRect(ctx, 84, 530, 912, 650, 28);
    ctx.fill();

    // Photo placement
    const photoX = Math.round(((template?.photoPlacement.xPercent ?? 50) / 100) * 1080);
    const photoY = Math.round(((template?.photoPlacement.yPercent ?? 52) / 100) * 1350);
    const radius = Math.round((template?.photoPlacement.sizePx ?? 184) / 2);

    ctx.save();
    ctx.beginPath();
    ctx.arc(photoX, photoY, radius, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();

    if (photoDataUrl) {
      try {
        const userImg = await loadImage(photoDataUrl);
        ctx.drawImage(userImg, photoX - radius, photoY - radius, radius * 2, radius * 2);
      } catch {
        ctx.fillStyle = '#f1f5f9';
        ctx.fillRect(photoX - radius, photoY - radius, radius * 2, radius * 2);
      }
    } else {
      ctx.fillStyle = '#f1f5f9';
      ctx.fillRect(photoX - radius, photoY - radius, radius * 2, radius * 2);
      ctx.fillStyle = primary;
      ctx.font = '800 68px Inter, sans-serif';
      ctx.textAlign = 'center';
      const initial = participation.participantName.charAt(0).toUpperCase() || 'P';
      ctx.fillText(initial, photoX, photoY + 24);
    }
    ctx.restore();

    ctx.strokeStyle = accent;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(photoX, photoY, radius, 0, Math.PI * 2);
    ctx.stroke();

    // Heading / Name placement
    const headX = Math.round(((template?.headingPlacement.xPercent ?? 50) / 100) * 1080);
    const headY = Math.round(((template?.headingPlacement.yPercent ?? 66) / 100) * 1350);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#0f172a';
    ctx.font = '800 44px Inter, sans-serif';
    ctx.fillText(participation.participantName, headX, headY);

    ctx.fillStyle = '#64748b';
    ctx.font = '600 25px Inter, sans-serif';
    ctx.fillText(
      `${participation.location.ward}, ${participation.location.locality} • ${participation.location.district}`,
      headX,
      headY + 46
    );

    // Contribution badge placement
    const badgeX = Math.round(((template?.badgePlacement.xPercent ?? 50) / 100) * 1080);
    const badgeY = Math.round(((template?.badgePlacement.yPercent ?? 77) / 100) * 1350);

    ctx.fillStyle = primary;
    drawRoundedRect(ctx, badgeX - 310, badgeY - 52, 620, 96, 20);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = '800 36px Inter, sans-serif';
    const contribText =
      challenge.type === 'QUANTITY_BASED'
        ? `${participation.quantity} ${challenge.unitLabel} • ₹${participation.amount.toLocaleString('en-IN')}`
        : `₹${participation.amount.toLocaleString('en-IN')} Contributed`;
    ctx.fillText(contribText, badgeX, badgeY + 10);

    // Footer
    ctx.fillStyle = accent;
    ctx.font = '700 24px Inter, sans-serif';
    ctx.fillText(
      `${template?.footerText || challenge.organizationName}  •  /${challenge.shortCode}`,
      540,
      1256
    );

    return canvas.toDataURL('image/png');
  }
}
