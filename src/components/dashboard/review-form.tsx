"use client";
import { useState } from "react";
import { Star } from "lucide-react";
import { submitReview } from "@/lib/actions/reviews";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";

export function ReviewForm({ bookingId }: { bookingId: string }) {
  const { toast } = useToast();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);

  const handleSubmit = async () => {
    if (!comment.trim()) {
      toast({ title: "Please write a short review", description: "Tell us how the food and service were.", variant: "error" });
      return;
    }
    setSending(true);
    const result = await submitReview(bookingId, rating, comment.trim());
    setSending(false);
    if (result.ok) {
      setDone(true);
      toast({ title: "Review submitted", description: "Thank you for sharing your experience.", variant: "success" });
    } else {
      toast({ title: "Review could not be submitted", description: result.error, variant: "error" });
    }
  };

  if (done) {
    return (
      <Card className="mt-6 p-6">
        <h2 className="font-heading text-2xl font-semibold">Thank you for your review</h2>
        <p className="mt-2 text-sm leading-6 text-muted-warm">Your review now helps other guests choose the right catering package.</p>
      </Card>
    );
  }

  return (
    <Card className="mt-6 p-6">
      <h2 className="font-heading text-2xl font-semibold">Review this catering service</h2>
      <p className="mt-2 text-sm leading-6 text-muted-warm">Your event is completed and paid. How was the food and service?</p>
      <div className="mt-4 flex gap-1" role="radiogroup" aria-label="Your rating">
        {[1, 2, 3, 4, 5].map((value) => (
          <button
            key={value}
            type="button"
            aria-label={`${value} star${value > 1 ? "s" : ""}`}
            onClick={() => setRating(value)}
            className="rounded-full p-1 transition hover:scale-110"
          >
            <Star className={`h-7 w-7 ${value <= rating ? "fill-saffron text-saffron" : "text-border-warm"}`} />
          </button>
        ))}
      </div>
      <Textarea
        className="mt-4"
        rows={3}
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder="The food was fresh, the team arrived on time, and our guests loved it."
      />
      <Button className="mt-4 w-full py-3" disabled={sending} onClick={handleSubmit}>
        {sending ? "Submitting review..." : "Submit Review"}
      </Button>
    </Card>
  );
}
