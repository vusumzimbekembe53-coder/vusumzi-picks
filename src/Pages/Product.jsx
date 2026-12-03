
import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Product3DViiewer from '../Components/Product3DViiewer';
import { useCart } from '../context/CartContext';
import api from '../services/api';

const fabricOptions = [
  { name: 'Warm Beige', color: '#C8BBA7' },
  { name: 'Ivory', color: '#E8E1D5' },
  { name: 'Olive', color: '#66715A' },
  { name: 'Charcoal', color: '#444444' },
  { name: 'Terracotta', color: '#B78C6C' },
  { name: 'Dusty Grey', color: '#999999' },
];

const feetOptions = [
  { name: 'Natural Wood', color: '#8B5E3C' },
  { name: 'Light Oak', color: '#C49A6C' },
  { name: 'Dark Walnut', color: '#4B3025' },
  { name: 'Black', color: '#242424' },
];

const Product = () => {
  const { id } = useParams();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [fabricColor, setFabricColor] = useState('#C8BBA7');
  const [feetColor, setFeetColor] = useState('#8B5E3C');
  const [selectedFabric, setSelectedFabric] = useState('Warm Beige');
  const [selectedFeet, setSelectedFeet] = useState('Natural Wood');
  const [addedToCart, setAddedToCart] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError('');

        const data = await api(`/products/${id}`);
        setProduct(data.product);
      } catch (err) {
        setError(err.message || 'Unable to load this product.');
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  if (loading) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-[#F5F3EB] text-[#66715A]">
        Loading furniture...
      </main>
    );
  }

  if (error || !product) {
    return (
      <main className="flex min-h-[70vh] flex-col items-center justify-center bg-[#F5F3EB] px-6 text-center text-[#333C32]">
        <h1 className="font-serif text-3xl">
          Product not found
        </h1>

        <p className="mt-3 text-[#66715A]">
          {error || "We couldn't find the furniture piece you're looking for."}
        </p>

        <Link
          to="/shop"
          className="mt-6 rounded-md bg-[#66715A] px-6 py-3 text-sm text-white transition hover:bg-[#333C32]"
        >
          Back to Shop
        </Link>
      </main>
    );
  }

  const isSofa = product.category === 'sofa';

  const formattedPrice = new Intl.NumberFormat('en-ZA', {
    style: 'currency',
    currency: 'ZAR',
    maximumFractionDigits: 2,
  }).format(product.price);

  const handleAddToCart = () => {
    addToCart({
      ...product,
      fabricColor: isSofa ? fabricColor : undefined,
      feetColor: isSofa ? feetColor : undefined,
      selectedFabric: isSofa ? selectedFabric : undefined,
      selectedFeet: isSofa ? selectedFeet : undefined,
    });

    setAddedToCart(true);

    setTimeout(() => {
      setAddedToCart(false);
    }, 2500);
  };

  return (
    <main className="min-h-screen bg-[#F5F3EB] px-5 py-10 text-[#333C32] md:px-10 lg:px-16">

      <div className="mb-8 text-sm text-[#66715A]">
        <Link to="/" className="hover:text-[#B78C6C]">Home</Link>
        <span className="mx-2">/</span>
        <Link to="/shop" className="hover:text-[#B78C6C]">Shop</Link>
        <span className="mx-2">/</span>
        <span className="text-[#333C32]">{product.name}</span>
      </div>

      <section className="grid grid-cols-1 items-start gap-10 lg:grid-cols-2 lg:gap-16">

        <div>
          {product.model ? (
            <div className="overflow-hidden rounded-xl bg-[#F0EDE4]">
              <Product3DViiewer
                modelPath={product.model}
                fabricColor={fabricColor}
                feetColor={feetColor}
                enableCustomization={isSofa}
              />
            </div>
          ) : (
            <div className="flex h-72 items-center justify-center rounded-xl bg-[#F0EDE4] text-[#66715A]">
              3D model coming soon
            </div>
          )}

          <p className="mt-3 text-center text-sm text-[#66715A]">
            Drag to rotate and explore this piece.
          </p>
        </div>

        <div className="py-2">

          <p className="mb-3 text-xs uppercase tracking-[0.2em] text-[#8B806F]">
            {isSofa ? 'Sofa Collection' : 'Furniture Collection'}
          </p>

          <h1 className="font-serif text-3xl leading-tight md:text-4xl">
            {product.name}
          </h1>

          <p className="mt-5 text-2xl font-medium text-[#66715A]">
            {formattedPrice}
          </p>

          <div className="my-7 h-px bg-[#DCD8CC]" />

          <p className="leading-7 text-[#66685D]">
            {product.description}
          </p>

          {isSofa && (
            <div className="mt-8 space-y-8">

              <div>
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="font-medium">Fabric colour</h2>
                  <span className="text-sm text-[#66715A]">
                    {selectedFabric}
                  </span>
                </div>

                <div className="flex flex-wrap gap-3">
                  {fabricOptions.map((option) => (
                    <button
                      key={option.name}
                      type="button"
                      title={option.name}
                      aria-label={`Choose ${option.name} fabric`}
                      aria-pressed={selectedFabric === option.name}
                      onClick={() => {
                        setFabricColor(option.color);
                        setSelectedFabric(option.name);
                      }}
                      className={`h-10 w-10 rounded-full border-2 transition ${
                        selectedFabric === option.name
                          ? 'scale-110 border-[#333C32] ring-2 ring-[#A8AA91] ring-offset-2'
                          : 'border-transparent hover:scale-105'
                      }`}
                      style={{ backgroundColor: option.color }}
                    />
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="font-medium">Feet finish</h2>
                  <span className="text-sm text-[#66715A]">
                    {selectedFeet}
                  </span>
                </div>

                <div className="flex flex-wrap gap-3">
                  {feetOptions.map((option) => (
                    <button
                      key={option.name}
                      type="button"
                      title={option.name}
                      aria-label={`Choose ${option.name} feet`}
                      aria-pressed={selectedFeet === option.name}
                      onClick={() => {
                        setFeetColor(option.color);
                        setSelectedFeet(option.name);
                      }}
                      className={`h-10 w-10 rounded-full border-2 transition ${
                        selectedFeet === option.name
                          ? 'scale-110 border-[#333C32] ring-2 ring-[#A8AA91] ring-offset-2'
                          : 'border-transparent hover:scale-105'
                      }`}
                      style={{ backgroundColor: option.color }}
                    />
                  ))}
                </div>
              </div>

              <p className="text-xs leading-5 text-[#8B806F]">
                Explore different colour combinations to see how
                your sofa could look in your space.
              </p>
            </div>
          )}

          {product.features?.length > 0 && (
            <div className="mt-8">
              <h2 className="mb-4 font-medium">Product details</h2>

              <ul className="space-y-3">
                {product.features.map((feature, index) => (
                  <li
                    key={index}
                    className="flex items-start gap-3 text-sm text-[#66685D]"
                  >
                    <span className="mt-1 text-[#B78C6C]">✓</span>
                    {feature}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-9">
            <button
              type="button"
              onClick={handleAddToCart}
              className="w-full rounded-md bg-[#66715A] px-8 py-4 text-sm font-medium text-white transition hover:bg-[#333C32]"
            >
              {addedToCart ? 'Added to Cart' : 'Add to Cart'}
            </button>

            {addedToCart && (
              <Link
                to="/cart"
                className="mt-3 block text-center text-sm text-[#66715A] underline underline-offset-4"
              >
                View your cart
              </Link>
            )}
          </div>

          <p className="mt-5 text-center text-xs text-[#8B806F]">
            Thoughtfully selected furniture for everyday living.
          </p>
        </div>
      </section>

      <div className="mt-16 border-t border-[#DCD8CC] pt-8">
        <Link
          to="/shop"
          className="text-sm text-[#66715A] transition hover:text-[#B78C6C]"
        >
          ← Continue shopping
        </Link>
      </div>
    </main>
  );
};

export default Product;
