import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import LinkifiedText from "@/components/LinkifiedText";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { ArrowLeft, MapPin, Clock, Building2, Send, ExternalLink } from "lucide-react";

const JobDetail = () => {
  const { id } = useParams();
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    github_url: "",
    resume_url: "",
    cover_letter: "",
  });

  const { data: selectedJob, isLoading, error } = useQuery({
    queryKey: ["job", id],
    enabled: !!id,
    queryFn: async () => {
      const { data, error } = await supabase.from("jobs").select("*").eq("id", id!).eq("published", true).maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  const isExternalApply =
    selectedJob?.apply_method === "link" && /^https?:\/\//i.test(selectedJob.apply_url ?? "");

  const handleApply = () => {
    if (isExternalApply && selectedJob?.apply_url) {
      window.open(selectedJob.apply_url, "_blank", "noopener,noreferrer");
    } else {
      setIsDialogOpen(true);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const resetForm = () => {
    setFormData({ name: "", email: "", phone: "", github_url: "", resume_url: "", cover_letter: "" });
    setIsDialogOpen(false);
  };

  const handleSubmitApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedJob) return;

    setIsSubmitting(true);

    try {
      const { error } = await supabase.from("job_applications").insert({
        job_id: selectedJob.id,
        name: formData.name.trim(), email: formData.email.trim(), phone: formData.phone.trim(),
        resume_url: formData.resume_url.trim() || null, github_url: formData.github_url.trim() || null,
        cover_letter: formData.cover_letter.trim(),
      });
      if (error) throw error;
      toast({ title: "Application submitted", description: "Thank you. Our hiring team has received your application." });
      resetForm();
    } catch {
      toast({ title: "Application not submitted", description: "Please try again later. Your details have not been sent.", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-between bg-gradient-to-b from-background via-background to-muted/20">
      <Header />

      <main className="flex-grow section-container pt-32 pb-20">
        <Link to="/careers" className="text-link mb-12"><ArrowLeft size={18} /> Back to careers</Link>

        {isLoading ? (
          <p className="text-muted-foreground">Loading position...</p>
        ) : error ? (
          <p role="alert" className="text-destructive">Unable to load this position. Please try again later.</p>
        ) : !selectedJob ? (
          <div className="py-20">
            <h1 className="text-4xl font-bold text-primary">Position unavailable</h1>
            <p className="mt-4 text-muted-foreground">This job may have been filled, unpublished, or the link may have changed.</p>
          </div>
        ) : (
          <article className="max-w-4xl space-y-10">
            <header className="space-y-5">
              <div className="flex flex-wrap gap-2">
                <Badge className="bg-secondary text-secondary-foreground font-semibold px-2.5 py-1 text-xs">{selectedJob.department}</Badge>
                <Badge variant="outline" className="text-accent border-accent/20 bg-accent/5 font-semibold text-xs">{selectedJob.type}</Badge>
              </div>
              <h1 className="text-4xl md:text-5xl font-bold text-primary tracking-tight">{selectedJob.title}</h1>
              <div className="flex flex-wrap items-center gap-5 text-sm text-muted-foreground">
                <span className="flex items-center gap-1.5"><Building2 className="h-4 w-4 text-accent" />{selectedJob.department}</span>
                <span className="flex items-center gap-1.5"><MapPin className="h-4 w-4 text-accent" />{selectedJob.location}</span>
                <span className="flex items-center gap-1.5"><Clock className="h-4 w-4 text-accent" />{selectedJob.type}</span>
              </div>
              <Button
                className="bg-primary hover:bg-accent text-white font-semibold h-12 px-8 rounded-xl transition-all duration-300 shadow-md hover:shadow-lg"
                onClick={handleApply}
              >
                Apply For This Position
                {isExternalApply && <ExternalLink className="ml-2 h-4 w-4" />}
              </Button>
            </header>

            <section className="rounded-2xl border border-border/80 bg-background p-8 space-y-3">
              <h2 className="text-2xl font-semibold text-primary">Job Overview</h2>
              <p className="text-muted-foreground leading-relaxed whitespace-pre-line"><LinkifiedText text={selectedJob.description} /></p>
            </section>

            <section className="rounded-2xl border border-border/80 bg-background p-8 space-y-3">
              <h2 className="text-2xl font-semibold text-primary">Key Requirements</h2>
              <p className="text-muted-foreground leading-relaxed whitespace-pre-line"><LinkifiedText text={selectedJob.requirements} /></p>
            </section>

            <Button
              className="w-full sm:w-auto bg-primary hover:bg-accent text-white font-semibold h-12 px-8 rounded-xl transition-all duration-300 shadow-md hover:shadow-lg"
              onClick={handleApply}
            >
              Apply For This Position
              {isExternalApply && <ExternalLink className="ml-2 h-4 w-4" />}
            </Button>
          </article>
        )}
      </main>

      {/* Application Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[90%] max-h-screen overflow-auto rounded-3xl border border-border bg-background p-8 sm:p-10 flex flex-col justify-center mx-auto">
          <DialogHeader className="space-y-3 text-center">
            <DialogTitle className="text-3xl font-extrabold text-primary text-center">
              Apply for {selectedJob?.title}
            </DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground text-center max-w-md mx-auto">
              Please fill out the form below to submit your application to our hiring team.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmitApplication} className="space-y-6 pt-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-sm font-semibold text-primary">Full Name</Label>
                <Input
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="John Doe"
                  required
                  disabled={isSubmitting}
                  className="rounded-xl h-11 border-border"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm font-semibold text-primary">Email Address</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="john@example.com"
                  required
                  disabled={isSubmitting}
                  className="rounded-xl h-11 border-border"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="space-y-2">
                <Label htmlFor="phone" className="text-sm font-semibold text-primary">Phone Number</Label>
                <Input
                  id="phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  placeholder="+250 788 123 456"
                  required
                  disabled={isSubmitting}
                  className="rounded-xl h-11 border-border"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="github_url" className="text-sm font-semibold text-primary">GitHub/Portfolio Link</Label>
                <Input
                  id="github_url"
                  name="github_url"
                  value={formData.github_url}
                  onChange={handleInputChange}
                  placeholder="https://github.com/johndoe"
                  disabled={isSubmitting}
                  className="rounded-xl h-11 border-border"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="resume_url" className="text-sm font-semibold text-primary">Resume Link (PDF/Google Drive, optional)</Label>
              <Input
                id="resume_url"
                name="resume_url"
                value={formData.resume_url}
                onChange={handleInputChange}
                placeholder="https://drive.google.com/..."
                disabled={isSubmitting}
                className="rounded-xl h-11 border-border"
              />
              
            </div>

            <div className="space-y-2">
              <Label htmlFor="cover_letter" className="text-sm font-semibold text-primary">Cover Letter / Message</Label>
              <Textarea
                id="cover_letter"
                name="cover_letter"
                value={formData.cover_letter}
                onChange={handleInputChange}
                placeholder="Tell us why you are a great fit for this role..."
                required
                disabled={isSubmitting}
                rows={4}
                className="rounded-xl border-border resize-none"
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={resetForm}
                disabled={isSubmitting}
                className="rounded-xl"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="bg-accent hover:bg-accent/90 text-accent-foreground rounded-xl px-6 h-11"
              >
                {isSubmitting ? (
                  <span className="flex items-center gap-2">
                    <span className="animate-spin rounded-full h-4.5 w-4.5 border-b-2 border-white"></span>
                    Submitting...
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    <Send className="h-4 w-4" />
                    Submit Application
                  </span>
                )}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <Footer />
    </div>
  );
};

export default JobDetail;
