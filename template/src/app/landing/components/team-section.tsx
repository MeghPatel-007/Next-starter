"use client"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardTitle,
} from "@/components/ui/card"
import { CardDecorator } from "@/components/ui/card-decorator"
import { Globe } from "lucide-react"
import { Github, Linkedin } from "@/components/icons/brand-icons"

const team = [
  {
    id: 1,
    name: "MeghPatel",
    role: "Founder & CEO",
    description:
      "Former co-founder of TechFlow. Early staff at Microsoft and Google.",
    fallback: "MP",
    social: {
      linkedin: "#",
      github: "#",
      website: "#",
    },
  },
  {
    id: 2,
    name: "MeghPatel",
    role: "Engineering Manager",
    description: "Lead engineering teams at Stripe, Discord, and Meta Labs.",
    fallback: "MP",
    social: {
      linkedin: "#",
      github: "#",
      website: "#",
    },
  },
  {
    id: 3,
    name: "MeghPatel",
    role: "Product Manager",
    description: "Former PM for Linear, Lambda School, and On Deck.",
    fallback: "MP",
    social: {
      linkedin: "#",
      github: "#",
      website: "#",
    },
  },
  {
    id: 4,
    name: "MeghPatel",
    role: "Frontend Developer",
    description: "Former frontend dev for Linear, Coinbase, and PostScript.",
    fallback: "MP",
    social: {
      linkedin: "#",
      github: "#",
      website: "#",
    },
  },
  {
    id: 5,
    name: "MeghPatel",
    role: "Backend Developer",
    description: "Lead backend dev at Clearbit. Former Clearbit and Loom.",
    fallback: "MP",
    social: {
      linkedin: "#",
      github: "#",
      website: "#",
    },
  },
  {
    id: 6,
    name: "MeghPatel",
    role: "Product Designer",
    description:
      "Founding design team at Figma. Former Pleo, Stripe, and Tile.",
    fallback: "MP",
    social: {
      linkedin: "#",
      github: "#",
      website: "#",
    },
  },
  {
    id: 7,
    name: "MeghPatel",
    role: "UX Researcher",
    description:
      "Lead user research for Slack. Contractor for Netflix and Udacity.",
    fallback: "MP",
    social: {
      linkedin: "#",
      github: "#",
      website: "#",
    },
  },
  {
    id: 8,
    name: "MeghPatel",
    role: "Customer Success",
    description: "Lead CX at Wealthsimple. Former PagerDuty and Squreen.",
    fallback: "MP",
    social: {
      linkedin: "#",
      github: "#",
      website: "#",
    },
  },
]

export function TeamSection() {
  return (
    <section id="team" className="py-24 sm:py-32">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mx-auto max-w-4xl text-center mb-16">
          <Badge variant="outline" className="mb-4">
            Our Team
          </Badge>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl mb-6">
            Meet our team
          </h2>
          <p className="text-lg text-muted-foreground mb-8">
            We are a passionate team of innovators, builders, and
            problem-solvers dedicated to creating exceptional digital
            experiences that make a difference.
          </p>
        </div>

        {/* Team Grid */}
        <div className="grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 xl:grid-cols-4">
          {team.map((member) => (
            <Card key={member.id} className="shadow-xs py-2">
              <CardContent className="p-4">
                <div className="text-center">
                  {/* Avatar */}
                  <div className="flex justify-center mb-4">
                    <CardDecorator>
                      <Avatar className="size-24 border shadow-lg">
                        <AvatarFallback className="text-lg font-semibold">
                          {member.fallback}
                        </AvatarFallback>
                      </Avatar>
                    </CardDecorator>
                  </div>

                  {/* Name and Role */}
                  <CardTitle className="mb-1 text-lg">{member.name}</CardTitle>
                  <CardDescription className="mb-3 font-medium text-primary">
                    {member.role}
                  </CardDescription>

                  {/* Description */}
                  <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
                    {member.description}
                  </p>

                  {/* Social Links */}
                  <div className="flex items-center justify-center gap-3">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-8 cursor-pointer hover:text-primary"
                      nativeButton={false}
                      render={
                        <a
                          href={member.social.linkedin}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${member.name} LinkedIn`}
                        />
                      }
                    >
                      <Linkedin />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-8 cursor-pointer hover:text-primary"
                      nativeButton={false}
                      render={
                        <a
                          href={member.social.github}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${member.name} GitHub`}
                        />
                      }
                    >
                      <Github />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-8 cursor-pointer hover:text-primary"
                      nativeButton={false}
                      render={
                        <a
                          href={member.social.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${member.name} Website`}
                        />
                      }
                    >
                      <Globe />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
