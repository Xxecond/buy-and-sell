"use client";

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type RefObject,
} from "react";
import Image from "next/image";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Pencil, Plus, RefreshCw, Save, Upload, X } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  useCreateHeroSlide,
  useUpdateHeroSlide,
} from "@/features/hero/hooks/useHeroSlides";
import type {
  ContentSpacing,
  HeroSlide,
  HeroSlidePayload,
} from "@/features/hero/services/hero";
import { heroSlideSchema, type HeroSlideFormValues } from "../schemas/schema";

const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || "").replace(
  /\/api\/?$/,
  "",
);

const DEFAULT_VALUES: HeroSlideFormValues = {
  heading: "",
  description: "",
  buttonText: "",
  buttonLink: "",
  textPosition: "left",
  verticalPosition: "center",
  textAlignment: "left",
  textColor: "#ffffff",
  headingSize: "large",
  contentSpacing: "normal",
  backgroundImage: null,
  foregroundImage: null,
  hasExistingImage: false,
};

const headingSizeClasses = {
  small: "text-xl sm:text-2xl",
  medium: "text-2xl sm:text-3xl",
  large: "text-3xl sm:text-4xl",
  "extra-large": "text-4xl sm:text-5xl",
};

const contentSpacingClasses: Record<ContentSpacing, string> = {
  compact: "space-y-2",
  normal: "space-y-3",
  relaxed: "space-y-4",
  spacious: "space-y-6",
};

function resolveImageUrl(url: string | null) {
  if (!url) return "";
  if (/^https?:\/\//i.test(url)) return url;
  return `${API_BASE_URL}${url.startsWith("/") ? "" : "/"}${url}`;
}

function getErrorMessage(error: unknown) {
  const err = error as {
    response?: { data?: { message?: string; error?: string } };
    message?: string;
  };
  return (
    err.response?.data?.message ||
    err.response?.data?.error ||
    err.message ||
    "Something went wrong."
  );
}

interface ImageFieldProps {
  title: string;
  type: "background" | "foreground";
  preview: string;
  file: File | null;
  inputRef: RefObject<HTMLInputElement | null>;
  onChange: (
    event: ChangeEvent<HTMLInputElement>,
    type: "background" | "foreground",
  ) => void;
  onClear: (type: "background" | "foreground") => void;
}

function ImageField({
  title,
  type,
  preview,
  file,
  inputRef,
  onChange,
  onClear,
}: ImageFieldProps) {
  const id = `${type}Image`;

  return (
    <div className="rounded-xl border border-slate-100 p-3">
      <div className="mb-3 flex items-center justify-between">
        <h4 className="text-sm font-semibold text-slate-800">{title}</h4>
        {file && (
          <span className="max-w-[150px] truncate text-xs text-emerald-700">
            {file.name}
          </span>
        )}
      </div>

      <Input
        ref={inputRef}
        id={id}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={(event) => onChange(event, type)}
        className="sr-only"
      />

      <label
        htmlFor={id}
        className="flex min-h-28 cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-slate-200 bg-slate-50 px-3 py-4 text-center transition hover:border-emerald-400 hover:bg-emerald-50/40"
      >
        <Upload size={20} className="mb-2 text-emerald-700" />
        <span className="text-sm font-semibold text-slate-700">
          {file ? "Change image" : "Choose image"}
        </span>
        <span className="mt-1 text-xs text-slate-400">
          JPG, PNG or WebP · Max 5MB
        </span>
      </label>

      {preview && (
        <div className="mt-3">
          <div
            className={`relative overflow-hidden rounded-lg border border-slate-100 bg-slate-50 ${
              type === "background" ? "aspect-[4/3]" : "aspect-square"
            }`}
          >
            <Image
              src={preview}
              alt={`${title} preview`}
              fill
              unoptimized
              sizes="(max-width: 768px) 100vw, 50vw"
              className={
                type === "background" ? "object-cover" : "object-contain"
              }
            />
          </div>

          <button
            type="button"
            onClick={() => onClear(type)}
            className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-red-600 hover:text-red-700"
          >
            <X size={13} />
            Clear preview
          </button>
        </div>
      )}
    </div>
  );
}

interface HeroSlideFormProps {
  editingSlide: HeroSlide | null;
  onCancelEdit: () => void;
  onSaved: (message: string) => void;
  onError: (message: string) => void;
}

export function HeroSlideForm({
  editingSlide,
  onCancelEdit,
  onSaved,
  onError,
}: HeroSlideFormProps) {
  const createMutation = useCreateHeroSlide();
  const updateMutation = useUpdateHeroSlide();
  const saving = createMutation.isPending || updateMutation.isPending;

  const backgroundInputRef = useRef<HTMLInputElement>(null);
  const foregroundInputRef = useRef<HTMLInputElement>(null);

  const [backgroundPreview, setBackgroundPreview] = useState("");
  const [foregroundPreview, setForegroundPreview] = useState("");

  const form = useForm<HeroSlideFormValues>({
    resolver: zodResolver(heroSlideSchema),
    defaultValues: DEFAULT_VALUES,
  });

  useEffect(() => {
    if (editingSlide) {
      const bgUrl = resolveImageUrl(editingSlide.backgroundImageUrl);
      const fgUrl = resolveImageUrl(editingSlide.foregroundImageUrl);

      setBackgroundPreview(bgUrl);
      setForegroundPreview(fgUrl);

      form.reset({
        heading: editingSlide.heading ?? "",
        description: editingSlide.description ?? "",
        buttonText: editingSlide.buttonText ?? "",
        buttonLink: editingSlide.buttonLink ?? "",
        textPosition: editingSlide.textPosition || "left",
        verticalPosition: editingSlide.verticalPosition || "center",
        textAlignment: editingSlide.textAlignment || "left",
        textColor: editingSlide.textColor || "#ffffff",
        headingSize: editingSlide.headingSize || "large",
        contentSpacing: editingSlide.contentSpacing || "normal",
        backgroundImage: null,
        foregroundImage: null,
        hasExistingImage: Boolean(bgUrl || fgUrl),
      });
    } else {
      setBackgroundPreview("");
      setForegroundPreview("");
      form.reset(DEFAULT_VALUES);
    }

    if (backgroundInputRef.current) backgroundInputRef.current.value = "";
    if (foregroundInputRef.current) foregroundInputRef.current.value = "";
  }, [editingSlide, form]);

  useEffect(() => {
    return () => {
      if (backgroundPreview.startsWith("blob:")) {
        URL.revokeObjectURL(backgroundPreview);
      }
      if (foregroundPreview.startsWith("blob:")) {
        URL.revokeObjectURL(foregroundPreview);
      }
    };
  }, [backgroundPreview, foregroundPreview]);

  const watched = form.watch();

  const handleFileChange = (
    event: ChangeEvent<HTMLInputElement>,
    type: "background" | "foreground",
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const preview = URL.createObjectURL(file);
    if (type === "background") {
      form.setValue("backgroundImage", file, { shouldValidate: true });
      setBackgroundPreview(preview);
    } else {
      form.setValue("foregroundImage", file, { shouldValidate: true });
      setForegroundPreview(preview);
    }
  };

  const clearImage = (type: "background" | "foreground") => {
    if (type === "background") {
      form.setValue("backgroundImage", null, { shouldValidate: true });
      setBackgroundPreview("");
      if (backgroundInputRef.current) backgroundInputRef.current.value = "";
    } else {
      form.setValue("foregroundImage", null, { shouldValidate: true });
      setForegroundPreview("");
      if (foregroundInputRef.current) foregroundInputRef.current.value = "";
    }

    const remainingBg = type === "background" ? "" : backgroundPreview;
    const remainingFg = type === "foreground" ? "" : foregroundPreview;
    form.setValue(
      "hasExistingImage",
      Boolean(
        (remainingBg && !remainingBg.startsWith("blob:")) ||
        (remainingFg && !remainingFg.startsWith("blob:")),
      ),
      { shouldValidate: true },
    );
  };

  const handleSecondaryAction = () => {
    if (editingSlide) {
      onCancelEdit();
      return;
    }

    setBackgroundPreview("");
    setForegroundPreview("");
    form.reset(DEFAULT_VALUES);
    if (backgroundInputRef.current) backgroundInputRef.current.value = "";
    if (foregroundInputRef.current) foregroundInputRef.current.value = "";
  };

  const onSubmit = async (values: HeroSlideFormValues) => {
    if (saving) return;

    const payload: HeroSlidePayload = {
      ...(values.backgroundImage && {
        backgroundImage: values.backgroundImage,
      }),
      ...(values.foregroundImage && {
        foregroundImage: values.foregroundImage,
      }),
      heading: values.heading,
      description: values.description,
      buttonText: values.buttonText,
      buttonLink: values.buttonLink,
      textPosition: values.textPosition,
      verticalPosition: values.verticalPosition,
      textAlignment: values.textAlignment,
      textColor: values.textColor,
      headingSize: values.headingSize,
      contentSpacing: values.contentSpacing,
    };

    try {
      if (editingSlide) {
        await updateMutation.mutateAsync({ id: editingSlide.id, payload });
        onCancelEdit();
        onSaved("Hero slide updated successfully.");
      } else {
        await createMutation.mutateAsync(payload);
        setBackgroundPreview("");
        setForegroundPreview("");
        form.reset(DEFAULT_VALUES);
        onSaved("Hero slide created successfully.");
      }
    } catch (error) {
      onError(getErrorMessage(error));
    }
  };

  const previewAlignment = {
    left: "text-left",
    center: "text-center",
    right: "text-right",
  }[watched.textAlignment];

  const previewItemsAlignment = {
    left: "items-start",
    center: "items-center",
    right: "items-end",
  }[watched.textAlignment];

  const previewHorizontalPosition = {
    left: "justify-start",
    center: "justify-center",
    right: "justify-end",
  }[watched.textPosition];

  const previewVerticalPosition = {
    top: "items-start",
    center: "items-center",
    bottom: "items-end",
  }[watched.verticalPosition];

  const hasPreviewImage = Boolean(backgroundPreview || foregroundPreview);

  return (
    <section className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm sm:p-5">
      <div className="mb-5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="rounded-lg bg-emerald-50 p-2">
            {editingSlide ? (
              <Pencil size={18} className="text-emerald-700" />
            ) : (
              <Plus size={19} className="text-emerald-700" />
            )}
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {editingSlide ? "Edit Hero Slide" : "Create Hero Slide"}
            </h2>
            {editingSlide && (
              <p className="text-xs text-slate-500">
                Editing slide #{editingSlide.id}
              </p>
            )}
          </div>
        </div>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          {/* Images */}
          <div>
            <h3 className="mb-3 text-sm font-semibold text-slate-800">
              Images
            </h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <ImageField
                title="Background Image"
                type="background"
                preview={backgroundPreview}
                file={watched.backgroundImage}
                inputRef={backgroundInputRef}
                onChange={handleFileChange}
                onClear={clearImage}
              />
              <ImageField
                title="Foreground Image"
                type="foreground"
                preview={foregroundPreview}
                file={watched.foregroundImage}
                inputRef={foregroundInputRef}
                onChange={handleFileChange}
                onClear={clearImage}
              />
            </div>

            <FormField
              control={form.control}
              name="backgroundImage"
              render={() => (
                <FormItem className="mt-2">
                  <FormMessage />
                </FormItem>
              )}
            />

            <p className="mt-2 text-xs text-slate-400">
              Upload at least one image when creating a slide. Images are
              optional when editing.
            </p>
          </div>

          {/* Content */}
          <div className="border-t border-slate-100 pt-5">
            <h3 className="mb-4 text-base font-bold text-slate-900">
              Hero Content
            </h3>

            <div className="space-y-4">
              <FormField
                control={form.control}
                name="heading"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Heading</FormLabel>
                    <FormControl>
                      <Input
                        maxLength={150}
                        placeholder="Discover Your Style"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Textarea
                        rows={4}
                        maxLength={500}
                        placeholder="Explore our latest collection."
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="buttonText"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Button Text</FormLabel>
                      <FormControl>
                        <Input
                          maxLength={50}
                          placeholder="Shop Now"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="buttonLink"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Button Link</FormLabel>
                      <FormControl>
                        <Input
                          maxLength={2048}
                          placeholder="/shop"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>
          </div>

          {/* Styling */}
          <div className="border-t border-slate-100 pt-5">
            <h3 className="mb-4 text-sm font-semibold text-slate-800">
              Positioning & Styling
            </h3>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <FormField
                control={form.control}
                name="textPosition"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Horizontal Position</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="left">Left</SelectItem>
                        <SelectItem value="center">Center</SelectItem>
                        <SelectItem value="right">Right</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="verticalPosition"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Vertical Position</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="top">Top</SelectItem>
                        <SelectItem value="center">Center</SelectItem>
                        <SelectItem value="bottom">Bottom</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="textAlignment"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Text Alignment</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="left">Left</SelectItem>
                        <SelectItem value="center">Center</SelectItem>
                        <SelectItem value="right">Right</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="headingSize"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Heading Size</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="small">Small</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="large">Large</SelectItem>
                        <SelectItem value="extra-large">Extra Large</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="contentSpacing"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Content Spacing</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="compact">Compact</SelectItem>
                        <SelectItem value="normal">Normal</SelectItem>
                        <SelectItem value="relaxed">Relaxed</SelectItem>
                        <SelectItem value="spacious">Spacious</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="textColor"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Text Colour</FormLabel>
                    <FormControl>
                      <div className="flex h-10 items-center gap-3 rounded-lg border border-slate-200 px-3">
                        <Input
                          type="color"
                          className="h-7 w-9 cursor-pointer border-0 bg-transparent"
                          {...field}
                        />
                        <span className="text-xs font-medium text-slate-600">
                          {field.value.toUpperCase()}
                        </span>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>

          {/* Live Preview */}
          <div className="border-t border-slate-100 pt-5">
            <h3 className="mb-3 text-sm font-semibold text-slate-800">
              Live Preview
            </h3>

            <div className="relative isolate flex aspect-[16/9] min-h-[220px] w-full overflow-hidden rounded-xl bg-gradient-to-br from-slate-700 to-slate-950 sm:min-h-[320px]">
              {backgroundPreview && (
                <Image
                  src={backgroundPreview}
                  alt="Hero background"
                  fill
                  unoptimized
                  sizes="100vw"
                  className="absolute inset-0 -z-20 object-cover"
                />
              )}

              {hasPreviewImage && (
                <div className="absolute inset-0 -z-10 bg-black/20" />
              )}

              {foregroundPreview && (
                <div className="pointer-events-none absolute inset-y-0 right-0 z-0 flex w-1/2 items-center justify-center">
                  <div className="relative h-full w-full">
                    <Image
                      src={foregroundPreview}
                      alt="Hero foreground"
                      fill
                      unoptimized
                      sizes="50vw"
                      className="object-contain"
                    />
                  </div>
                </div>
              )}

              <div
                className={`absolute inset-0 z-10 flex p-5 sm:p-10 ${previewHorizontalPosition} ${previewVerticalPosition}`}
              >
                <div
                  className={`flex w-full max-w-[75%] flex-col sm:max-w-[60%] ${previewItemsAlignment} ${contentSpacingClasses[watched.contentSpacing]} ${previewAlignment}`}
                  style={{ color: watched.textColor }}
                >
                  {watched.heading && (
                    <h2
                      className={`w-full break-words font-extrabold leading-[1.1] tracking-tight ${headingSizeClasses[watched.headingSize]}`}
                    >
                      {watched.heading}
                    </h2>
                  )}

                  {watched.description && (
                    <p className="w-full text-xs leading-relaxed sm:text-sm sm:leading-6">
                      {watched.description}
                    </p>
                  )}

                  {watched.buttonText && (
                    <span className="inline-flex w-fit items-center justify-center rounded-lg bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white sm:px-5 sm:py-3 sm:text-sm">
                      {watched.buttonText}
                    </span>
                  )}

                  {!watched.heading &&
                    !watched.description &&
                    !watched.buttonText && (
                      <p className="w-full text-sm opacity-70">
                        Your hero content will appear here.
                      </p>
                    )}
                </div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col gap-2 border-t border-slate-100 pt-5 sm:flex-row">
            <Button
              type="submit"
              disabled={saving}
              variant="special"
              className="flex-3"
            >
              {saving ? (
                <RefreshCw size={16} className="mr-2 animate-spin" />
              ) : (
                <Save size={16} className="mr-2" />
              )}
              {saving
                ? "Saving..."
                : editingSlide
                  ? "Save Changes"
                  : "Create Slide"}
            </Button>

            <Button
              type="button"
              variant="outline"
              onClick={handleSecondaryAction}
              disabled={saving}
              className="flex-1"
            >
              <X size={15} className="mr-1.5" />
              {editingSlide ? "Cancel Editing" : "Reset"}
            </Button>
          </div>
        </form>
      </Form>
    </section>
  );
}
