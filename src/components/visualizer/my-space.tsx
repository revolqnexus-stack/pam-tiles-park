"use client";

import { Columns2, Download, Eye, ImageUp, PenLine, RotateCcw, Share2, X } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { business } from "@/data/business";
import { WhatsAppIcon } from "@/components/enquiry/whatsapp-icon";
import { useEnquiry } from "@/components/enquiry/enquiry-provider";
import { buttonClass } from "@/components/ui/button";
import { WishlistButton } from "@/components/wishlist/wishlist-button";
import { collectionName, finishName, spaces } from "@/data/categories";
import { getImage, imageUrl } from "@/data/images";
import { formatSize, siteUrl } from "@/lib/format";
import type { Point, Quad } from "@/lib/visualizer/perspective";
import type { TileSpec } from "@/lib/visualizer/render";
import { defaultCalibration, sampleRooms, type Calibration } from "@/lib/visualizer/rooms";
import { buildMessage, productLine } from "@/lib/whatsapp";
import type { Product, SpaceId } from "@/types/product";
import { SurfaceStage, type ExportFn } from "./surface-stage";

const MAX_BYTES = 15 * 1024 * 1024;

type Source =
  | { kind: "sample"; id: string }
  | { kind: "upload"; url: string; aspect: number; name: string };

function textureFor(p: Product) {
  return imageUrl(p.image, 700);
}

/** Real tile size and how it is laid. Unknown sizes preview as 600 × 600 mm. */
function tileSpec(p: Product | undefined): TileSpec | null {
  if (!p) return null;
  return {
    lengthMm: p.size?.lengthMm ?? 600,
    widthMm: p.size?.widthMm ?? 600,
    wood: p.category === "wood-look" || p.slug === "teak-deck",
    glossy: p.finish === "glossy",
    // Herringbone, chevron and mosaic photos already show the laid pattern,
    // with roughly five plank lengths across one photo. The teak photo is a
    // laid deck too, about one plank length across.
    patternPieces: /mosaic/i.test(p.appearance) ? 2 : /herringbone|chevron/i.test(p.appearance) ? 5 : p.slug === "teak-deck" ? 2 : undefined,
  };
}

/** Orders four tapped points as far left, far right, near right, near left. */
function orderCorners(points: Point[]): Quad {
  const byY = [...points].sort((a, b) => a.y - b.y);
  const [fl, fr] = byY.slice(0, 2).sort((a, b) => a.x - b.x);
  const [nl, nr] = byY.slice(2).sort((a, b) => a.x - b.x);
  return [fl, fr, nr, nl];
}

export function MySpace({ products }: { products: Product[] }) {
  const params = useSearchParams();
  const { openEnquiry } = useEnquiry();
  const fileRef = useRef<HTMLInputElement>(null);

  const [source, setSource] = useState<Source>({ kind: "sample", id: sampleRooms[0].id });
  const [calibration, setCalibration] = useState<Calibration>(sampleRooms[0].calibration);
  const [editing, setEditing] = useState(false);
  const [roomType, setRoomType] = useState<SpaceId>("living");
  const [selected, setSelected] = useState<string>(() => {
    const fromUrl = params.get("surface");
    return products.some((p) => p.slug === fromUrl) ? (fromUrl as string) : products[0]?.slug;
  });
  const [compareSlug, setCompareSlug] = useState<string | null>(null);
  const [placing, setPlacing] = useState<number | null>(null);
  const [shareNote, setShareNote] = useState<string | null>(null);
  const [sharing, setSharing] = useState(false);
  const exportRef = useRef<ExportFn | null>(null);
  const [grout, setGrout] = useState(true);
  const [showOriginal, setShowOriginal] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [onlySuggested, setOnlySuggested] = useState(false);

  // Release uploaded photos from memory when replaced or on unmount
  const uploadUrl = source.kind === "upload" ? source.url : null;
  useEffect(() => () => {
    if (uploadUrl) URL.revokeObjectURL(uploadUrl);
  }, [uploadUrl]);

  const room = source.kind === "sample" ? sampleRooms.find((r) => r.id === source.id)! : null;
  const photo = room ? imageUrl(room.image, 1600) : (source as Extract<Source, { kind: "upload" }>).url;
  const photoAlt = room ? getImage(room.image).alt : "Your room photo";
  const aspect = room ? room.width / room.height : (source as Extract<Source, { kind: "upload" }>).aspect;

  const product = products.find((p) => p.slug === selected);
  const compare = compareSlug ? products.find((p) => p.slug === compareSlug) : undefined;

  const listed = useMemo(
    () => (onlySuggested ? products.filter((p) => p.spaces.includes(roomType)) : products),
    [products, onlySuggested, roomType],
  );

  const stageProps = (p: Product | undefined) => ({
    photo,
    photoAlt,
    aspect,
    calibration,
    texture: p ? textureFor(p) : null,
    tile: tileSpec(p),
    nearWidthM: calibration.nearWidthM,
    grout,
    showOriginal,
  });

  const onFile = (file: File | undefined) => {
    setUploadError(null);
    if (!file) return;
    if (!/^image\/(jpeg|png|webp|heic|heif|avif)$/.test(file.type)) {
      setUploadError("That file is not a supported photo. Use a JPG, PNG, WebP or HEIC image.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setUploadError(`That photo is ${(file.size / 1024 / 1024).toFixed(1)} MB. Please use one under 15 MB.`);
      return;
    }
    const url = URL.createObjectURL(file);
    const img = new window.Image();
    img.onload = () => {
      setSource({ kind: "upload", url, aspect: img.naturalWidth / img.naturalHeight, name: file.name });
      setCalibration(defaultCalibration);
      setEditing(false);
      setPlacing(0);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      setUploadError("This browser could not open that photo. Try a JPG or PNG instead.");
    };
    img.src = url;
  };

  const chooseSample = (id: string) => {
    const r = sampleRooms.find((x) => x.id === id)!;
    setSource({ kind: "sample", id });
    setCalibration(r.calibration);
    setEditing(false);
    setPlacing(null);
  };

  const onPlace = (point: Point) => {
    if (placing === null) return;
    const points = [...calibration.mask.slice(0, placing), point];
    if (points.length < 4) {
      const mask = [...points, ...calibration.mask.slice(points.length)] as Quad;
      setCalibration((c) => ({ ...c, mask }));
      setPlacing(points.length);
      return;
    }
    setCalibration((c) => ({ ...c, mask: orderCorners(points) }));
    setPlacing(null);
  };

  const caption = product
    ? `${business.name} · ${product.name}${product.size ? ` · ${formatSize(product.size)}` : ""} · Illustrative preview`
    : business.name;

  const savePicture = async () => {
    const blob = await exportRef.current?.(caption);
    if (!blob || !product) return null;
    return new File([blob], `${product.slug}-in-my-room.jpg`, { type: "image/jpeg" });
  };

  const download = (file: File) => {
    const url = URL.createObjectURL(file);
    const a = document.createElement("a");
    a.href = url;
    a.download = file.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const sharePicture = async () => {
    if (!product) return;
    setSharing(true);
    setShareNote(null);
    try {
      const file = await savePicture();
      if (!file) {
        setShareNote("The picture could not be made. Check the floor outline and try again.");
        return;
      }
      const text = buildMessage({
        kind: "product",
        businessName: business.name,
        product: productLine(product, siteUrl()),
        roomType: spaces.find((s) => s.id === roomType)?.name,
        message: "I tried this tile on a photo of my room with your website.",
      });
      if (navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({ files: [file], text });
        } catch (e) {
          if ((e as DOMException).name !== "AbortError") setShareNote("Sharing did not open. Use Save picture and attach it in WhatsApp.");
        }
        return;
      }
      // Desktop: save the picture, then open the WhatsApp message to attach it to
      download(file);
      setShareNote("Picture saved. Attach it to the WhatsApp message that opens next.");
      openEnquiry({ kind: "product", product: productLine(product, siteUrl()), productSlug: product.slug, roomType: spaces.find((s) => s.id === roomType)?.name });
    } finally {
      setSharing(false);
    }
  };

  const savePictureOnly = async () => {
    const file = await savePicture();
    if (file) download(file);
    else setShareNote("The picture could not be made. Check the floor outline and try again.");
  };

  const resetOutline = () => setCalibration(room ? room.calibration : defaultCalibration);

  const requestQuote = () => {
    if (!product) return;
    openEnquiry({
      kind: "quotation",
      product: productLine(product),
      productSlug: product.slug,
      roomType: spaces.find((s) => s.id === roomType)?.name,
    });
  };

  const stepTitle = "eyebrow text-olive";

  return (
    <div className="grid gap-12 lg:grid-cols-12">
      {/* Preview */}
      <div className="lg:col-span-8">
        <div className={`grid gap-4 ${compare ? "md:grid-cols-2" : ""}`}>
          <SurfaceStage
            {...stageProps(product)}
            editing={editing}
            placing={placing}
            onPlace={onPlace}
            exportRef={exportRef}
            onMaskChange={(mask: Quad) => setCalibration((c) => ({ ...c, mask }))}
            label={compare ? `A · ${product?.name ?? ""}` : undefined}
          />
          {compare && <SurfaceStage {...stageProps(compare)} label={`B · ${compare.name}`} />}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setEditing((e) => !e)}
            aria-pressed={editing}
            className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-4 button-sm transition-colors duration-300 ease-soft ${
              editing ? "border-graphite bg-graphite text-chalk" : "border-line hover:border-graphite"
            }`}
          >
            <PenLine aria-hidden className="size-4" strokeWidth={1.5} />
            {editing ? "Done marking" : "Adjust floor outline"}
          </button>
          <button
            type="button"
            onPointerDown={() => setShowOriginal(true)}
            onPointerUp={() => setShowOriginal(false)}
            onPointerLeave={() => setShowOriginal(false)}
            onKeyDown={(e) => (e.key === " " || e.key === "Enter") && setShowOriginal(true)}
            onKeyUp={() => setShowOriginal(false)}
            onBlur={() => setShowOriginal(false)}
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line px-4 button-sm hover:border-graphite"
          >
            <Eye aria-hidden className="size-4" strokeWidth={1.5} />
            Hold to see original
          </button>
          {editing && (
            <button type="button" onClick={resetOutline} className="inline-flex min-h-11 items-center gap-2 px-4 button-sm text-ink-soft hover:text-graphite">
              <RotateCcw aria-hidden className="size-4" strokeWidth={1.5} /> Reset outline
            </button>
          )}
        </div>
        {editing && (
          <p className="body-6 mt-4 max-w-2xl text-ink-soft">
            Drag the four dots to the corners of the floor you want to cover. The top two are the far edge, the bottom two
            are nearest to you. On a keyboard, tab to a corner and use the arrow keys.
          </p>
        )}
      </div>

      {/* Controls */}
      <div className="flex flex-col gap-12 lg:col-span-4">
        <section aria-labelledby="step-photo">
          <h2 id="step-photo" className={stepTitle}>
            01 · Your room
          </h2>
          <div className="mt-4 flex flex-col gap-4">
            <input ref={fileRef} type="file" accept="image/*" className="sr-only" tabIndex={-1} onChange={(e) => onFile(e.target.files?.[0])} />
            <button type="button" onClick={() => fileRef.current?.click()} className={buttonClass("solid", "w-full")}>
              <ImageUp aria-hidden className="size-4" strokeWidth={1.5} />
              {source.kind === "upload" ? "Use a different photo" : "Upload a room photo"}
            </button>
            {uploadError && (
              <p role="alert" className="caption-4 text-[#9a3b2f]">
                {uploadError}
              </p>
            )}
            <p className="caption-5 text-ink-soft">Your photo stays on this device. It is not uploaded or stored anywhere.</p>
            <div className="flex flex-wrap gap-2">
              <span className="caption-4 w-full text-ink-soft">Or try a sample room</span>
              {sampleRooms.map((r) => {
                const active = source.kind === "sample" && source.id === r.id;
                return (
                  <button
                    key={r.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => chooseSample(r.id)}
                    className={`min-h-11 rounded-full border px-4 body-5 transition-colors duration-300 ease-soft ${
                      active ? "border-graphite bg-graphite text-chalk" : "border-line hover:border-graphite"
                    }`}
                  >
                    {r.name}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        <section aria-labelledby="step-room">
          <h2 id="step-room" className={stepTitle}>
            02 · Room type
          </h2>
          <select
            value={roomType}
            onChange={(e) => setRoomType(e.target.value as SpaceId)}
            className="mt-4 min-h-11 w-full border border-line bg-chalk px-4 body-3 hover:border-taupe"
            aria-label="Room type"
          >
            {spaces.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </section>

        <section aria-labelledby="step-surface">
          <div className="flex items-baseline justify-between gap-4">
            <h2 id="step-surface" className={stepTitle}>
              03 · Surface
            </h2>
            <label className="flex min-h-11 items-center gap-2 caption-4 text-ink-soft">
              <input type="checkbox" checked={onlySuggested} onChange={(e) => setOnlySuggested(e.target.checked)} className="size-4 accent-olive" />
              Suited to this room
            </label>
          </div>
          <ul className="mt-2 grid max-h-80 grid-cols-4 gap-2 overflow-y-auto pr-1" aria-label="Surfaces">
            {listed.map((p) => {
              const active = p.slug === selected;
              return (
                <li key={p.slug}>
                  <button
                    type="button"
                    onClick={() => setSelected(p.slug)}
                    aria-pressed={active}
                    title={p.name}
                    className={`group relative block aspect-square w-full overflow-hidden bg-stone outline-offset-2 ${active ? "outline-2 outline-graphite" : ""}`}
                  >
                    <span className="absolute inset-0 bg-cover bg-center transition-transform duration-500 ease-soft group-hover:scale-110" style={{ backgroundImage: `url("${imageUrl(p.image, 160)}")` }} />
                    <span className="sr-only">{p.name}</span>
                  </button>
                </li>
              );
            })}
          </ul>
          {listed.length === 0 && <p className="body-6 mt-4 text-ink-soft">No sample surfaces are tagged for this room yet. Untick the filter to see all.</p>}

          {product && (
            <div className="mt-6 border-t border-line pt-6">
              <p className="caption-4 uppercase tracking-[0.14em] text-ink-soft">{collectionName(product.category)}</p>
              <p className="heading-4 mt-1">{product.name}</p>
              <p className="body-6 mt-1 text-ink-soft">
                {finishName(product.finish)}
                {product.size ? ` · ${formatSize(product.size)}` : ""}
                {product.isDemo ? " · Sample" : ""}
              </p>
            </div>
          )}

          <div className="mt-6 flex flex-col gap-4">
            <label className="flex flex-col gap-2">
              <span className="flex justify-between title-4">
                Floor width at the front <span className="caption-5 text-ink-soft tabular-nums">{calibration.nearWidthM.toFixed(1)} m</span>
              </span>
              <input
                type="range"
                min={1}
                max={10}
                step={0.1}
                value={calibration.nearWidthM}
                onChange={(e) => setCalibration((c) => ({ ...c, nearWidthM: Number(e.target.value) }))}
                className="h-11 accent-olive"
              />
              <span className="caption-5 text-ink-soft">Tiles are drawn at their real size, so set this to the width of the marked floor nearest you.</span>
            </label>
            <label className="flex flex-col gap-2">
              <span className="flex justify-between title-4">
                Perspective <span className="caption-5 text-ink-soft">{calibration.perspective.toFixed(2)}</span>
              </span>
              <input
                type="range"
                min={0}
                max={2}
                step={0.05}
                value={calibration.perspective}
                onChange={(e) => setCalibration((c) => ({ ...c, perspective: Number(e.target.value) }))}
                className="h-11 accent-olive"
              />
            </label>
            <label className="flex min-h-11 items-center gap-3 body-5">
              <input type="checkbox" checked={grout} onChange={(e) => setGrout(e.target.checked)} className="size-4 accent-olive" />
              Show grout lines
            </label>
          </div>
        </section>

        <section aria-labelledby="step-compare">
          <h2 id="step-compare" className={stepTitle}>
            04 · Compare and save
          </h2>
          <div className="mt-4 flex flex-col gap-4">
            {compare ? (
              <div className="flex items-center justify-between gap-4 bg-chalk px-4 py-3">
                <span className="body-5">Comparing with {compare.name}</span>
                <button type="button" onClick={() => setCompareSlug(null)} className="grid size-11 place-items-center hover:bg-stone/50" aria-label="Stop comparing">
                  <X aria-hidden className="size-4" strokeWidth={1.5} />
                </button>
              </div>
            ) : null}
            <label className="flex flex-col gap-2">
              <span className="flex items-center gap-2 title-4">
                <Columns2 aria-hidden className="size-4" strokeWidth={1.5} /> Compare side by side with
              </span>
              <select
                value={compareSlug ?? ""}
                onChange={(e) => setCompareSlug(e.target.value || null)}
                className="min-h-11 w-full border border-line bg-chalk px-4 body-3 hover:border-taupe"
              >
                <option value="">Choose a second surface</option>
                {products
                  .filter((p) => p.slug !== selected)
                  .map((p) => (
                    <option key={p.slug} value={p.slug}>
                      {p.name}
                    </option>
                  ))}
              </select>
            </label>
            {product && <WishlistButton slug={product.slug} name={product.name} variant="full" className="w-full" />}
            {compare && <WishlistButton slug={compare.slug} name={compare.name} variant="full" className="w-full" />}
          </div>
        </section>

        <section aria-labelledby="step-share">
          <h2 id="step-share" className={stepTitle}>
            05 · Send this picture
          </h2>
          <p className="body-6 mt-2 text-ink-soft">Show your family, or send it to the showroom so they know exactly what you mean.</p>
          <div className="mt-4 flex flex-col gap-2">
            <button type="button" onClick={sharePicture} disabled={!product || sharing} className={buttonClass("olive", "w-full")}>
              <Share2 aria-hidden className="size-4" strokeWidth={1.5} /> {sharing ? "Preparing picture" : "Share on WhatsApp"}
            </button>
            <button type="button" onClick={savePictureOnly} disabled={!product} className={buttonClass("outline", "w-full")}>
              <Download aria-hidden className="size-4" strokeWidth={1.5} /> Save picture
            </button>
            {shareNote && (
              <p role="status" className="caption-5 text-ink-soft">
                {shareNote}
              </p>
            )}
          </div>
        </section>

        <section aria-labelledby="step-quote" className="bg-chalk p-6">
          <h2 id="step-quote" className={stepTitle}>
            06 · Request a quotation
          </h2>
          <p className="body-6 mt-2 text-ink-soft">Send the surface and room type to the showroom on WhatsApp. Bring your photo when you visit.</p>
          <button type="button" onClick={requestQuote} disabled={!product} className={buttonClass("olive", "mt-4 w-full")}>
            <WhatsAppIcon className="size-4" /> Request a quotation
          </button>
        </section>
      </div>
    </div>
  );
}
