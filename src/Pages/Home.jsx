
import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { Link } from 'react-router-dom'
import Product3DViiewer from '../Components/Product3DViiewer'
import products from '../data/data'
import Our from '../assets/couch.jpg'
import Sofa from '../Three/Sofa'

const Home = () => {
  return (
    <main className="bg-[#F5F3EB] text-[#333C32]">

      {/* HERO SECTION */}
      <section className="px-6 md:px-12 lg:px-20 py-12 md:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center max-w-[1400px] mx-auto">

          <div className="space-y-7 text-center lg:text-left">

            <span className="text-[#66715A] uppercase tracking-[0.25em] text-xs font-semibold">
              Furniture for the way you live
            </span>

            <h1 className="font-serif text-5xl md:text-6xl lg:text-7xl leading-tight">
              Make yourself
              <span className="block text-[#66715A] italic">
                at home.
              </span>
            </h1>

            <p className="text-[#666B5F] text-base md:text-lg leading-8 max-w-lg mx-auto lg:mx-0">
              Your home should feel like you. Explore furniture
              you'll love, discover different styles and find
              pieces that fit your space.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">

              <Link
                to="/shop"
                className="bg-[#66715A] text-white px-8 py-4 rounded-lg hover:bg-[#333C32] transition duration-300 text-center"
              >
                Explore furniture
              </Link>

              <a
                href="https://wa.me/27699303923"
                target="_blank"
                rel="noopener noreferrer"
                className="border border-[#66715A] text-[#66715A] px-8 py-4 rounded-lg hover:bg-[#66715A] hover:text-white transition duration-300 text-center"
              >
                Let's talk
              </a>

            </div>

            <p className="text-sm text-[#858779]">
              Thoughtful pieces. Comfortable spaces. A home that feels yours.
            </p>

          </div>

          {/* 3D HERO VIEWER */}
          <div className="w-full h-[380px] md:h-[520px] bg-[#E9E8DC] rounded-2xl overflow-hidden">

            <Canvas
              camera={{ position: [4, 3, 5], fov: 40 }}
              dpr={[1, 1.5]}
              gl={{ antialias: true }}
            >
              <ambientLight intensity={1.5} />

              <directionalLight
                position={[5, 5, 5]}
                intensity={2}
              />

             <Sofa/>

              <OrbitControls
                enableZoom
                enablePan={false}
                minDistance={3}
                maxDistance={8}
                enableDamping
                dampingFactor={0.08}
              />
            </Canvas>

          </div>

        </div>
      </section>


      {/* INTRODUCTION */}
      <section className="bg-white py-16 px-6 md:px-12">

        <div className="max-w-3xl mx-auto text-center space-y-5">

          <span className="text-[#66715A] uppercase tracking-[0.2em] text-xs font-semibold">
            A little about us
          </span>

          <h2 className="font-serif text-3xl md:text-5xl">
            Good furniture makes a house feel like home.
          </h2>

          <p className="text-[#73766B] leading-8">
            Whether you're furnishing a new space or giving
            your home a fresh look, we're here to help you find
            pieces that suit your style, your space and your
            everyday life.
          </p>

          <Link
            to="/about"
            className="inline-block text-[#66715A] font-semibold border-b border-[#66715A] pb-1 hover:text-[#B78C6C] transition"
          >
            Get to know us
          </Link>

        </div>

      </section>


      {/* SHOP BY CATEGORY */}
      <section className="py-20 px-6 md:px-12 lg:px-20">

        <div className="max-w-[1400px] mx-auto">

          <div className="flex flex-col md:flex-row justify-between md:items-end gap-5 mb-10">

            <div className="space-y-3">

              <span className="text-[#66715A] uppercase tracking-[0.2em] text-xs font-semibold">
                Find your style
              </span>

              <h2 className="font-serif text-4xl md:text-5xl">
                Make room for something lovely.
              </h2>

              <p className="text-[#73766B]">
                Start with the pieces that make a space yours.
              </p>

            </div>

            <Link
              to="/shop"
              className="text-[#66715A] font-semibold hover:text-[#B78C6C] transition"
            >
              View everything →
            </Link>

          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

            <Link to="/shop" className="group relative h-[380px] rounded-xl overflow-hidden bg-[#E9E1D5]">

              <img
                src="https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=900"
                alt="Comfortable modern sofa"
                className="w-full h-full object-cover group-hover:scale-105 transition duration-700"
                loading="lazy"
              />

              <div className="absolute inset-0 bg-black/25 group-hover:bg-black/40 transition" />

              <div className="absolute bottom-7 left-7 text-white">
                <h3 className="font-serif text-3xl">Sofas</h3>
                <p className="mt-2 text-sm">Find your favourite seat.</p>
              </div>

            </Link>

            <Link to="/shop" className="group relative h-[380px] rounded-xl overflow-hidden bg-[#E9E1D5]">

              <img
                src="https://images.unsplash.com/photo-1503602642458-232111445657?w=900"
                alt="Modern designer chair"
                className="w-full h-full object-cover group-hover:scale-105 transition duration-700"
                loading="lazy"
              />

              <div className="absolute inset-0 bg-black/25 group-hover:bg-black/40 transition" />

              <div className="absolute bottom-7 left-7 text-white">
                <h3 className="font-serif text-3xl">Chairs</h3>
                <p className="mt-2 text-sm">Comfort in every corner.</p>
              </div>

            </Link>

            <Link to="/shop" className="group relative h-[380px] rounded-xl overflow-hidden bg-[#E9E1D5]">

              <img
                src="https://images.unsplash.com/photo-1499933374294-4584851497cc?w=900"
                alt="Wooden furniture and table"
                className="w-full h-full object-cover group-hover:scale-105 transition duration-700"
                loading="lazy"
              />

              <div className="absolute inset-0 bg-black/25 group-hover:bg-black/40 transition" />

              <div className="absolute bottom-7 left-7 text-white">
                <h3 className="font-serif text-3xl">Tables</h3>
                <p className="mt-2 text-sm">Bring everyone together.</p>
              </div>

            </Link>

          </div>

        </div>

      </section>


      {/* FEATURED PRODUCTS */}
      <section className="bg-white py-20 px-6 md:px-12 lg:px-20">

        <div className="max-w-[1400px] mx-auto">

          <div className="text-center mb-12 space-y-4">

            <span className="text-[#66715A] uppercase tracking-[0.2em] text-xs font-semibold">
              Handpicked for your home
            </span>

            <h2 className="font-serif text-4xl md:text-5xl">
              Find something you'll love.
            </h2>

            <p className="text-[#73766B] max-w-xl mx-auto">
              Have a look at some of our favourites.
              You might just find your next favourite piece here.
            </p>

          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">

            {products.slice(0, 3).map((product) => (

              <article
                key={product.id}
                className="group space-y-4"
              >

                <div className="bg-[#F5F3EB] rounded-xl overflow-hidden">

                  <Product3DViiewer modelPath={product.model} />

                </div>

                <div className="flex justify-between items-start gap-3">

                  <div className="space-y-2">

                    <h3 className="font-serif text-xl">
                      {product.name}
                    </h3>

                   

                  </div>

                 

                </div>

              </article>

            ))}

          </div>

          <div className="text-center mt-12">

            <Link
              to="/shop"
              className="inline-block bg-[#66715A] text-white px-10 py-4 rounded-lg hover:bg-[#333C32] transition duration-300"
            >
              Browse all furniture
            </Link>

          </div>

        </div>

      </section>


      {/* SOFA CUSTOMIZATION */}
      <section className="py-20 px-6 md:px-12 lg:px-20">

        <div className="max-w-[1400px] mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">

          <div className="rounded-2xl overflow-hidden">

            <img
              src="https://images.unsplash.com/photo-1550254478-ead40cc54513?w=1200"
              alt="Modern sofa in a warm natural interior"
              className="w-full h-[400px] md:h-[520px] object-cover"
              loading="lazy"
            />

          </div>

          <div className="space-y-6">

            <span className="text-[#66715A] uppercase tracking-[0.2em] text-xs font-semibold">
              Make it yours
            </span>

            <h2 className="font-serif text-4xl md:text-5xl leading-tight">
              Wish this sofa came in another colour?
            </h2>

            <p className="text-[#73766B] leading-8">
              We believe your furniture should work with your
              home, not the other way around. Explore different
              fabric colours and finishes to find a look that
              feels right for you.
            </p>

            <Link
              to="/shop"
              className="inline-block bg-[#66715A] text-white px-8 py-4 rounded-lg hover:bg-[#333C32] transition"
            >
              Find your sofa
            </Link>

            <p className="text-sm text-[#858779]">
              Customization options depend on the selected sofa.
            </p>

          </div>

        </div>

      </section>


      {/* OUR STORY */}
      <section className="bg-[#E9EAE0] py-20 px-6 md:px-12 lg:px-20">

        <div className="max-w-[1400px] mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">

          <div className="overflow-hidden rounded-2xl">

            <img
              src={Our}
              alt="Furniture and interior styling"
              className="w-full h-[350px] md:h-[480px] object-cover hover:scale-105 transition duration-700"
              loading="lazy"
            />

          </div>

          <div className="space-y-6">

            <span className="text-[#66715A] uppercase tracking-[0.2em] text-xs font-semibold">
              Our story
            </span>

            <h2 className="font-serif text-4xl md:text-5xl leading-tight">
              Furniture should feel like it belongs.
            </h2>

            <p className="text-[#62695D] leading-8">
              We believe a home is more than just a place to live.
              It's where you relax, spend time with the people
              you love and create memories.
            </p>

            <p className="text-[#62695D] leading-8">
              That's why we're passionate about helping you find
              furniture that suits your taste, your space and
              your everyday life. From comfortable sofas to
              beautiful tables, we're here to help you make
              yourself at home.
            </p>

            <Link
              to="/about"
              className="inline-block bg-[#66715A] text-white px-8 py-4 rounded-lg hover:bg-[#333C32] transition"
            >
              More about us
            </Link>

          </div>

        </div>

      </section>


      {/* WHY SHOP WITH US */}
      <section className="py-20 px-6 md:px-12 lg:px-20 bg-white">

        <div className="max-w-[1400px] mx-auto">

          <div className="text-center mb-14 space-y-3">

            <span className="text-[#66715A] uppercase tracking-[0.2em] text-xs font-semibold">
              A little reassurance
            </span>

            <h2 className="font-serif text-4xl md:text-5xl">
              Shopping should feel easy.
            </h2>

          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10">

            <div className="text-center space-y-4">

              <div className="text-[#66715A] text-3xl">
                <i className="fa-solid fa-couch"></i>
              </div>

              <h3 className="font-serif text-2xl">
                Furniture you'll love
              </h3>

              <p className="text-[#73766B] leading-7">
                Explore furniture for different tastes,
                spaces and everyday needs.
              </p>

            </div>

            <div className="text-center space-y-4">

              <div className="text-[#66715A] text-3xl">
                <i className="fa-solid fa-palette"></i>
              </div>

              <h3 className="font-serif text-2xl">
                More ways to make it yours
              </h3>

              <p className="text-[#73766B] leading-7">
                Choose from available colours and finishes
                on selected furniture.
              </p>

            </div>

            <div className="text-center space-y-4">

              <div className="text-[#66715A] text-3xl">
                <i className="fa-solid fa-comments"></i>
              </div>

              <h3 className="font-serif text-2xl">
                We're here to help
              </h3>

              <p className="text-[#73766B] leading-7">
                Have a question? Get in touch and we'll
                be happy to assist.
              </p>

            </div>

          </div>

        </div>

      </section>


      {/* FINAL CTA */}
      <section className="bg-[#333C32] text-white py-20 px-6 text-center">

        <div className="max-w-3xl mx-auto space-y-6">

          <span className="text-[#B8BEA6] uppercase tracking-[0.2em] text-xs font-semibold">
            Let's make your space feel like home
          </span>

          <h2 className="font-serif text-4xl md:text-6xl">
            Found something you like?
          </h2>

          <p className="text-[#D2D5C9] leading-8">
            Take a look through our furniture and find
            something that feels right for your home.
          </p>

          <Link
            to="/shop"
            className="inline-block bg-[#B78C6C] text-[#333C32] px-10 py-4 rounded-lg hover:bg-[#F5F3EB] transition duration-300 font-semibold"
          >
            Start exploring
          </Link>

        </div>

      </section>

    </main>
  )
}

export default Home
