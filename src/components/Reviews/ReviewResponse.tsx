import {
  formatReviewDate,
  type SellerResponseRecord,
} from '../../services/reviewValidation';

interface ReviewResponseProps {
  response: SellerResponseRecord;
}

export function ReviewResponse({ response }: ReviewResponseProps) {
  return (
    <div className="mt-4 border border-[#E6DCD1] bg-[#F5EEE6]/55 p-4 sm:p-5 space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#C49A55]">
          Response from the Brand
        </p>
        <p className="text-[11px] text-[#78695D]">
          {response.authorName} · {formatReviewDate(response.updatedAtIso || response.respondedAtIso)}
        </p>
      </div>
      <p className="text-xs sm:text-sm leading-relaxed text-[#292019]">
        {response.responseText}
      </p>
    </div>
  );
}
