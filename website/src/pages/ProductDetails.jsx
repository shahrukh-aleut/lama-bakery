import { FaWhatsapp } from "react-icons/fa";
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Minus, Plus } from "lucide-react";
import PageShell from "../components/PageShell";
import AddToCart from "../components/AddToCart";
import { api, imageUrl, FALLBACK_IMAGE } from "../lib/api";
import { sortedImages } from "../lib/format";
import { card, secondaryButton } from "../lib/ui";
import { WHATSAPP_NUMBER } from "../data/content";

export default function ProductDetails() {
  const { id: slug } = useParams();
  /* key: start fresh when moving between products */
  return <ProductView key={slug} slug={slug} />;
}

function ProductView({ slug }) {
  const [product, setProduct] = useState(null);
  const [error, setError] = useState("");
  const [imageIndex, setImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    let stale = false;
    api(`/products/${encodeURIComponent(slug)}`)
      .then(({ data }) => !stale && setProduct(data))
      .catch((err) => !stale && setError(err.message));
    return () => {
      stale = true;
    };
  }, [slug]);

  if (!product) {
    return (
      <PageShell>
        <div className="py-20 text-center">
          <p className="mb-6 text-text-light" role={error ? "alert" : undefined}>
            {error || "Loading product..."}
          </p>
          <Link to="/products" className={secondaryButton}>Back to products</Link>
        </div>
      </PageShell>
    );
  }

  const images = sortedImages(product);
  const main = images[imageIndex] || images[0];
  const tab = product.category === "CAKES" ? "cakes" : "accessories";
  const enquiry = `Hi Lama Bakery, I am interested in the "${product.name}". Please share details.`;
  const fallback = (e) => {
    e.currentTarget.onerror = null;
    e.currentTarget.src = FALLBACK_IMAGE;
  };

  return (
    <PageShell>
      <nav className="mb-6 flex flex-wrap gap-2 text-sm">
        <Link to={`/products/${tab}`} className="inline-block py-1 capitalize text-chocolate hover:text-caramel">{tab}</Link>
        <span className="text-text-light">/</span>
        <span className="font-medium text-cocoa">{product.name}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-2 lg:gap-14">
        <div className="space-y-4">
          <div className="overflow-hidden rounded-3xl border border-bakery bg-white shadow-sm">
            <img
              src={imageUrl(main?.imageUrl)}
              alt={product.name}
              onError={fallback}
              className="h-[320px] w-full object-contain sm:h-[480px]"
            />
          </div>
          {images.length > 1 && (
            <div className="flex flex-wrap gap-3">
              {images.map((img, i) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setImageIndex(i)}
                  aria-label={`Show photo ${i + 1}`}
                  aria-pressed={i === imageIndex}
                  className={`overflow-hidden rounded-xl border-2 bg-white ${
                    i === imageIndex ? "border-[#6B3012]" : "border-bakery"
                  }`}
                >
                  <img src={imageUrl(img.imageUrl)} alt="" onError={fallback} className="h-20 w-20 object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <h1 className="mb-4 font-heading text-3xl font-bold text-cocoa sm:text-4xl">{product.name}</h1>
          {product.description && (
            <p className="mb-6 whitespace-pre-line leading-relaxed text-text-light">{product.description}</p>
          )}

          <div className={`${card} space-y-5`}>
            <div className="flex items-center gap-3">
              <span className="text-sm font-semibold text-cocoa">Quantity</span>
              <button type="button" aria-label="Decrease quantity" onClick={() => setQuantity((q) => Math.max(1, q - 1))} className="flex h-9 w-9 items-center justify-center rounded-full border border-bakery">
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-8 text-center font-bold" aria-live="polite">{quantity}</span>
              <button type="button" aria-label="Increase quantity" onClick={() => setQuantity((q) => Math.min(99, q + 1))} className="flex h-9 w-9 items-center justify-center rounded-full border border-bakery">
                <Plus className="h-4 w-4" />
              </button>
            </div>
            <AddToCart product={product} quantity={quantity} />
          </div>

          <a
            href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(enquiry)}`}
            target="_blank"
            rel="noopener noreferrer"
            className={`${secondaryButton} mt-5 w-full`}
          >
            <FaWhatsapp className="h-4 w-4" aria-hidden="true" />
            Ask on WhatsApp
          </a>
        </div>
      </div>
    </PageShell>
  );
}
