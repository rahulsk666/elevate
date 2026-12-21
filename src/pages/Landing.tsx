import { Button } from "@/components/ui/button";
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  MessageCircle,
  Search,
  Sparkles,
} from "lucide-react";
import { Link } from "react-router-dom";

export default function Landing() {
  return (
    <div className="">
      <header className="border-b border-border/50">
        <div className="container mx-auto flex h-16 items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
              <BookOpen className="h-4 w-4 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold">Elevate</span>
          </div>

          <Button asChild>
            <Link to="/login">Sign in</Link>
          </Button>
        </div>
      </header>

      <section className="py-24 md:py-32 flex items-center justify-center">
        <div className="container">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
              <Sparkles className="h-4 w-4" />
              Personal learning-plan copilot
            </div>
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-6">
              Plan a goal.
              <span className="text-primary"> Confirm the path.</span>
            </h1>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Elevate turns a learning goal or job target into a previewable
              course plan, then keeps the confirmed path searchable and ready
              for cited tutor answers.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" asChild>
                <Link to="/login">
                  Start planning
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link to="/login">Open your library</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section className="py-24 bg-muted/30 flex items-center justify-center">
        <div className="container">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4">
              From goal to a course you can study
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Generate a draft, edit it, and confirm only when the path looks
              right. Career gaps, search, and the tutor all work from your own
              library.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-8">
            <div className="bg-card rounded-2xl border border-border/50 p-8">
              <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                <Sparkles className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">AI planner</h3>
              <p className="text-muted-foreground">
                Preview a course, roadmaps, and lessons before anything is
                saved.
              </p>
            </div>

            <div className="bg-card rounded-2xl border border-border/50 p-8">
              <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                <Briefcase className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Career gaps</h3>
              <p className="text-muted-foreground">
                Paste a job target, compare it with your skills, and plan from
                the missing pieces.
              </p>
            </div>

            <div className="bg-card rounded-2xl border border-border/50 p-8">
              <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                <Search className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Library search</h3>
              <p className="text-muted-foreground">
                Find lessons with hybrid full-text and semantic search across
                your courses.
              </p>
            </div>

            <div className="bg-card rounded-2xl border border-border/50 p-8">
              <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                <MessageCircle className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Cited tutor</h3>
              <p className="text-muted-foreground">
                Ask questions and get answers grounded in lessons you already
                own.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-24 flex items-center justify-center">
        <div className="container">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-3xl font-bold mb-4">Ready to plan your next skill?</h2>
            <p className="text-muted-foreground mb-8">
              Sign in, set your weekly hours, and generate a learning path you
              can confirm into your library.
            </p>
            <Button size="lg" asChild>
              <Link to="/login">
                Create your first plan
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <footer className="border-t border-border/50 py-8 flex items-center justify-center">
        <div className="container flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-6 w-6 rounded bg-primary flex items-center justify-center">
              <BookOpen className="h-3 w-3 text-primary-foreground" />
            </div>
            <span className="font-semibold">Elevate</span>
          </div>
          <p className="text-sm text-muted-foreground">
            © 2026 Elevate. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
