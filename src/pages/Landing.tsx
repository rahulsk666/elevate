import { Button } from "@/components/ui/button";
import {
  ArrowRight,
  Briefcase,
  MessageCircle,
  Search,
  Sparkles,
} from "lucide-react";
import { Link } from "react-router-dom";
import { BrandLogo } from "@/components/BrandLogo";
import { wakeServer } from "@/api/health";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border/50 px-4">
        <div className="container mx-auto flex h-16 items-center justify-between gap-3">
          <BrandLogo size="sm" />
          <Button asChild>
            <Link to="/login" onClick={wakeServer}>Sign in</Link>
          </Button>
        </div>
      </header>

      <section className="flex items-center justify-center px-4 py-16 md:py-32">
        <div className="container">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary">
              <Sparkles className="h-4 w-4" />
              Personal learning-plan copilot
            </div>
            <h1 className="mb-6 text-3xl font-bold tracking-tight md:text-6xl">
              Plan a goal.
              <span className="text-primary"> Confirm the path.</span>
            </h1>
            <p className="mx-auto mb-8 max-w-2xl text-base text-muted-foreground md:text-xl">
              Elevate turns a learning goal or job target into a previewable
              course plan, then keeps the confirmed path searchable and ready
              for cited tutor answers.
            </p>
            <div className="flex flex-col justify-center gap-4 sm:flex-row">
              <Button size="lg" asChild>
                <Link to="/login" onClick={wakeServer}>
                  Start planning
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link to="/login" onClick={wakeServer}>Open your library</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section className="flex items-center justify-center bg-muted/30 px-4 py-16 md:py-24">
        <div className="container">
          <div className="mb-10 text-center md:mb-16">
            <h2 className="mb-4 text-2xl font-bold md:text-3xl">
              From goal to a course you can study
            </h2>
            <p className="mx-auto max-w-2xl text-muted-foreground">
              Generate a draft, edit it, and confirm only when the path looks
              right. Career gaps, search, and the tutor all work from your own
              library.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4 md:gap-8">
            <div className="rounded-2xl border border-border/50 bg-card p-6 md:p-8">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                <Sparkles className="h-6 w-6 text-primary" />
              </div>
              <h3 className="mb-2 text-xl font-semibold">AI planner</h3>
              <p className="text-muted-foreground">
                Preview a course, roadmaps, and lessons before anything is
                saved.
              </p>
            </div>

            <div className="rounded-2xl border border-border/50 bg-card p-6 md:p-8">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                <Briefcase className="h-6 w-6 text-primary" />
              </div>
              <h3 className="mb-2 text-xl font-semibold">Career gaps</h3>
              <p className="text-muted-foreground">
                Paste a job target, compare it with your skills, and plan from
                the missing pieces.
              </p>
            </div>

            <div className="rounded-2xl border border-border/50 bg-card p-6 md:p-8">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                <Search className="h-6 w-6 text-primary" />
              </div>
              <h3 className="mb-2 text-xl font-semibold">Library search</h3>
              <p className="text-muted-foreground">
                Find lessons with hybrid full-text and semantic search across
                your courses.
              </p>
            </div>

            <div className="rounded-2xl border border-border/50 bg-card p-6 md:p-8">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                <MessageCircle className="h-6 w-6 text-primary" />
              </div>
              <h3 className="mb-2 text-xl font-semibold">Cited tutor</h3>
              <p className="text-muted-foreground">
                Ask questions and get answers grounded in lessons you already
                own.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="flex items-center justify-center px-4 py-16 md:py-24">
        <div className="container">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="mb-4 text-2xl font-bold md:text-3xl">
              Ready to plan your next skill?
            </h2>
            <p className="mb-8 text-muted-foreground">
              Sign in, set your weekly hours, and generate a learning path you
              can confirm into your library.
            </p>
            <Button size="lg" asChild>
              <Link to="/login" onClick={wakeServer}>
                Create your first plan
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <footer className="flex items-center justify-center border-t border-border/50 px-4 py-8">
        <div className="container flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
          <BrandLogo size="sm" />
          <p className="text-sm text-muted-foreground">
            © 2026 Elevate. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
