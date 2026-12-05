import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { Link } from "react-router-dom";
import { MapPin, Clock, Search, Building2, ArrowRight } from "lucide-react";

interface Job {
  id: string;
  title: string;
  department: string;
  location: string;
  type: string;
  description: string;
  requirements: string;
  sort_order: number | null;
  published: boolean | null;
}

const Careers = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDepartment, setSelectedDepartment] = useState("All");
  const { data: jobs = [], isLoading, error: jobsError } = useQuery({
    queryKey: ["jobs"],
    queryFn: async (): Promise<Job[]> => {
      const { data, error } = await supabase.from("jobs").select("*").eq("published", true).order("sort_order");
      if (error) throw error;
      return data || [];
    },
  });

  const departments = ["All", ...Array.from(new Set(jobs.map((job) => job.department)))];

  const filteredJobs = jobs.filter((job) => {
    const matchesSearch = job.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          job.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDept = selectedDepartment === "All" || job.department === selectedDepartment;
    return matchesSearch && matchesDept;
  });

  return (
    <div className="min-h-screen flex flex-col justify-between bg-gradient-to-b from-background via-background to-muted/20">
      <Header />

      <main className="flex-grow pt-28 pb-16">
        {/* Careers Hero */}
        <section className="py-12 md:py-20 text-center relative overflow-hidden">
          <div className="absolute top-0 right-1/4 w-96 h-96 bg-accent/5 rounded-full filter blur-3xl -z-10"></div>
          <div className="section-container relative z-10 space-y-6">
            <Badge variant="secondary" className="px-3 py-1 text-sm bg-accent/10 text-accent font-semibold rounded-full border border-accent/20">
              Careers at Tian Group
            </Badge>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-primary tracking-tight">
              Build the Future With Us
            </h1>
            <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto">
              Join a team of passionate engineers, designers, and innovators building cutting-edge solutions in AI, automation, and smart systems.
            </p>
          </div>
        </section>

        {/* Job Portal Search and Filters */}
        <section className="section-container pb-12">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-background/60 backdrop-blur-md p-6 rounded-2xl border border-border/80 shadow-sm mb-12">
            <div className="relative w-full md:max-w-md">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                placeholder="Search jobs by title or keyword..."
                className="pl-11 h-11 border-border rounded-xl"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="flex flex-wrap gap-2 w-full md:w-auto justify-start md:justify-end">
              {departments.map((dept) => (
                <Button
                  key={dept}
                  variant={selectedDepartment === dept ? "default" : "outline"}
                  onClick={() => setSelectedDepartment(dept)}
                  className="rounded-xl px-4 py-2 font-medium"
                >
                  {dept}
                </Button>
              ))}
            </div>
          </div>

          {/* Job Postings Grid */}
          {isLoading ? <p className="text-center text-muted-foreground py-10">Loading positions...</p> : jobsError ? <p role="alert" className="text-center text-destructive py-10">Job listings could not load. Please try again later.</p> : filteredJobs.length === 0 ? (
            <div className="text-center py-20 bg-background/40 rounded-2xl border border-dashed border-border p-8">
              <Building2 className="h-12 w-12 text-muted-foreground/60 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-primary">No positions found</h3>
              <p className="text-muted-foreground mt-2">
                We couldn't find any job openings matching your current search criteria.
              </p>
              <Button
                variant="outline"
                className="mt-6 rounded-xl"
                onClick={() => { setSearchTerm(""); setSelectedDepartment("All"); }}
              >
                Clear Filters
              </Button>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-8">
              {filteredJobs.map((job) => (
                <Card
                  key={job.id}
                  className="flex flex-col justify-between overflow-hidden rounded-2xl border border-border/80 bg-background transition-all duration-500 hover:border-accent/40 hover:shadow-[0_20px_50px_rgba(20,38,62,0.06)] hover:-translate-y-1"
                >
                  <CardHeader className="p-6 pb-2 space-y-4">
                    <div className="flex flex-wrap gap-2 justify-between items-start">
                      <Badge className="bg-secondary text-secondary-foreground font-semibold px-2.5 py-1 text-xs">
                        {job.department}
                      </Badge>
                      <Badge variant="outline" className="text-accent border-accent/20 bg-accent/5 font-semibold text-xs">
                        {job.type}
                      </Badge>
                    </div>

                    <CardTitle className="text-2xl font-bold text-primary">
                      {job.title}
                    </CardTitle>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground pt-1 border-b border-border/40 pb-4">
                      <span className="flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-accent" />
                        {job.location}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-accent" />
                        {job.type}
                      </span>
                    </div>
                  </CardHeader>

                  <CardContent className="p-6 pt-2 space-y-6 flex-grow flex flex-col justify-between">
                    <p className="text-muted-foreground text-sm leading-relaxed line-clamp-3">
                      {job.description}
                    </p>

                    <Button
                      asChild
                      className="w-full bg-primary hover:bg-accent text-white font-semibold py-2.5 rounded-xl transition-all duration-300 shadow-md hover:shadow-lg mt-4"
                    >
                      <Link to={`/careers/${job.id}`}>
                        View Details <ArrowRight className="ml-2 h-4 w-4" />
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Careers;
