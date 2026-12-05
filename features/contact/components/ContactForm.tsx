"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, CheckCircle2, Send } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  contactSchema,
  type ContactFormValues,
} from "../schemas/schema";
import { submitContactMessage } from "../services/contact";

export function ContactForm() {
  const [submitted, setSubmitted] = useState(false);

  const form = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: "",
      email: "",
      subject: "",
      message: "",
    },
  });

  const onSubmit = async (values: ContactFormValues) => {
    try {
      await submitContactMessage(values);
      form.reset();
      setSubmitted(true);
    } catch (error) {
      form.setError("root", {
        message:
          error instanceof Error
            ? error.message
            : "Unable to send your message right now.",
      });
    }
  };

  if (submitted) {
    return (
      <div className="flex min-h-[500px] flex-col items-center justify-center py-12 text-center">
        <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50">
          <CheckCircle2 size={42} className="text-emerald-600" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 sm:text-3xl">
          Message received!
        </h2>
        <p className="mt-4 max-w-md leading-7 text-gray-600">
          Thank you for reaching out to Shoply. Your message has been sent to
          our customer support team.
        </p>
        <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <Button
            type="button"
            onClick={() => setSubmitted(false)}
            className="bg-emerald-700 hover:bg-emerald-800"
          >
            Send Another Message
            <ArrowRight size={17} />
          </Button>
          <Button variant="outline" asChild>
            <Link href="/">Back to Home</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="mb-8">
        <div className="mb-3 inline-flex items-center gap-2 text-sm font-semibold text-emerald-700">
          <Send size={16} />
          Send us a message
        </div>
        <h2 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
          How can we help?
        </h2>
        <p className="mt-3 leading-7 text-gray-600">
          Fill out the form below and tell us what you need help with.
        </p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Full name</FormLabel>
                  <FormControl>
                    <Input
                      autoComplete="name"
                      placeholder="Andrews Ampadu"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email address</FormLabel>
                  <FormControl>
                    <Input
                      type="email"
                      autoComplete="email"
                      placeholder="andrewsampadu9@gmail.com"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <FormField
            control={form.control}
            name="subject"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Subject</FormLabel>
                <FormControl>
                  <Input
                    placeholder="What is your message about?"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="message"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Message</FormLabel>
                <FormControl>
                  <Textarea
                    rows={4}
                    placeholder="Tell us how we can help..."
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {form.formState.errors.root && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {form.formState.errors.root.message}
            </div>
          )}

          <Button
            variant="special"
            type="submit"
            disabled={form.formState.isSubmitting}
          >
            {form.formState.isSubmitting ? "Sending..." : "Send Message"}
            <ArrowRight
              size={18}
              className="transition group-hover:translate-x-1"
            />
          </Button>

          <p className="text-center text-xs leading-5 text-gray-500">
            Please provide accurate contact details so we can get back to you.
          </p>
        </form>
      </Form>
    </>
  );
}
