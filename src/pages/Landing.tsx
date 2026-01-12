import { Button } from "@/components/ui/button";
import { ArrowRight, BookOpen, GraduationCap, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";

export default function Landing() {
  return (
    <div className="">
      <header className="border-b border-border/50">
        <div className="container mx-auto flex h-16 items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
              <BookOpen className="h-4 w-4 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold">Elevate</span>
          </div>

          {/* Sign in */}
          <Button asChild>
            <Link to="/login">Sign in</Link>
          </Button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-24 md:py-32 flex items-center justify-center">
        <div className="container">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
              <Sparkles className="h-4 w-4" />
              The Modern Learning Platform
            </div>
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-6">
              Create & Share
              <span className="text-primary"> Structured Learning Paths</span>
            </h1>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Build professional courses with organized roadmaps and lessons.
              Help others learn with clear, structured content.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" asChild>
                <Link to="/login">
                  Start Teaching
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link to="/browse">Browse Courses</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 bg-muted/30 flex items-center justify-center">
        <div className="container">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4">
              Everything you need to create amazing courses
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Our platform provides all the tools you need to create, manage,
              and share your knowledge.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-card rounded-2xl border border-border/50 p-8">
              <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                <BookOpen className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Structured Courses</h3>
              <p className="text-muted-foreground">
                Organize your content into courses, roadmaps, and lessons for
                clear learning paths.
              </p>
            </div>

            <div className="bg-card rounded-2xl border border-border/50 p-8">
              <div className="h-12 w-12 rounded-xl bg-green-400/10 flex items-center justify-center mb-4">
                <GraduationCap className="h-6 w-6 text-green-400" />
              </div>
              <h3 className="text-xl font-semibold mb-2">
                Multiple Content Types
              </h3>
              <p className="text-muted-foreground">
                Add videos, PDFs, code repositories, and rich notes to your
                lessons.
              </p>
            </div>

            <div className="bg-card rounded-2xl border border-border/50 p-8">
              <div className="h-12 w-12 rounded-xl bg-yellow-400/10 flex items-center justify-center mb-4">
                <Sparkles className="h-6 w-6 text-yellow-400" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Easy Management</h3>
              <p className="text-muted-foreground">
                Drag and drop to reorder, status controls for publishing, and
                intuitive editing.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 flex items-center justify-center">
        <div className="container">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-3xl font-bold mb-4">
              Ready to start teaching?
            </h2>
            <p className="text-muted-foreground mb-8">
              Join educators and creators who are sharing their knowledge with
              learners worldwide.
            </p>
            <Button size="lg" asChild>
              <Link to="/login">
                Create Your First Course
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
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
