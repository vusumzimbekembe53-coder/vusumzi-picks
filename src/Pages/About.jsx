
import React from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { Link } from 'react-router-dom'
import Sofa from '../Three/Sofa'

const About = () => {
  return (
    <main className="bg-[#F5F3EB] text-[#333C32]">

      {/* Page Introduction */}
      <section className="text-center px-6 py-16 md:py-24 max-w-4xl mx-auto">

        <p className="uppercase tracking-[0.2em] text-sm text-[#66715A] mb-5">
          A little about us
        </p>

        <h1 className="font-serif text-4xl md:text-6xl leading-tight">
          Making a house feel more like home.
        </h1>

        <p className="text-[#666B60] mt-6 text-base md:text-lg leading-relaxed max-w-2xl mx-auto">
          We believe the right furniture does more than fill a room.
          It brings comfort, character and a sense of belonging to the
          spaces we share every day.
        </p>

      </section>

      {/* Our Story */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-16 items-center px-6 md:px-12 pb-20 max-w-7xl mx-auto">

        {/* 3D Sofa */}
        <div className="w-full h-[350px] md:h-[550px] bg-[#EAE8DD] rounded-lg overflow-hidden">

          <Canvas
            camera={{ position: [0, 2, 5], fov: 45 }}
            dpr={[1, 1.5]}
          >
            <ambientLight intensity={1.2} />
            <directionalLight position={[5, 5, 5]} intensity={1.5} />

            <Sofa />

            <OrbitControls
              enablePan={false}
              enableZoom={true}
              minDistance={3}
              maxDistance={8}
              enableDamping
              dampingFactor={0.08}
            />
          </Canvas>

        </div>

        {/* Story Content */}
        <div className="space-y-7">

          <div>
            <p className="uppercase tracking-[0.2em] text-sm text-[#66715A] mb-3">
              Our story
            </p>

            <h2 className="font-serif text-3xl md:text-4xl leading-tight">
              Thoughtful pieces for everyday living.
            </h2>
          </div>

          <p className="text-[#666B60] leading-relaxed">
            Vusumzipicks is built around a simple idea: choosing furniture
            for your home should feel enjoyable, personal and straightforward.
          </p>

          <p className="text-[#666B60] leading-relaxed">
            Based in Johannesburg, South Africa, we're creating a furniture
            collection centred on contemporary design, practical living
            and pieces that bring character into a space.
          </p>

          <p className="text-[#666B60] leading-relaxed">
            From comfortable seating to tables and carefully chosen
            home accents, we want to make it easier to find pieces
            that feel right for your home.
          </p>

          <div className="border-l-2 border-[#B78C6C] pl-5 py-2">
            <p className="font-serif text-xl italic text-[#66715A]">
              Good furniture should look at home wherever you place it.
            </p>
          </div>

        </div>

      </section>

      {/* What Matters To Us */}
      <section className="bg-[#EAE8DD] px-6 md:px-12 py-16 md:py-20">

        <div className="max-w-7xl mx-auto">

          <div className="text-center max-w-2xl mx-auto mb-12">

            <p className="uppercase tracking-[0.2em] text-sm text-[#66715A] mb-4">
              What matters to us
            </p>

            <h2 className="font-serif text-3xl md:text-5xl">
              The little things make a difference.
            </h2>

            <p className="text-[#666B60] mt-5 leading-relaxed">
              Every part of the shopping experience should help you
              make a choice you feel good about.
            </p>

          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">

            <article className="text-center px-4">

              <h3 className="font-serif text-2xl mb-4">
                Thoughtful Selection
              </h3>

              <p className="text-[#666B60] leading-relaxed">
                We focus on furniture that balances appearance,
                comfort and everyday usefulness.
              </p>

            </article>

            <article className="text-center px-4">

              <h3 className="font-serif text-2xl mb-4">
                A Closer Look
              </h3>

              <p className="text-[#666B60] leading-relaxed">
                Explore selected furniture in interactive 3D.
                Rotate each piece and take a closer look before deciding.
              </p>

            </article>

            <article className="text-center px-4">

              <h3 className="font-serif text-2xl mb-4">
                Everyday Living
              </h3>

              <p className="text-[#666B60] leading-relaxed">
                We believe furniture should work beautifully
                in the homes and routines of everyday life.
              </p>

            </article>

          </div>

        </div>

      </section>

      {/* Our Vision */}
      <section className="px-6 py-20 md:py-24 text-center max-w-4xl mx-auto">

        <p className="uppercase tracking-[0.2em] text-sm text-[#66715A] mb-4">
          Looking ahead
        </p>

        <h2 className="font-serif text-3xl md:text-5xl">
          A more personal way to furnish your home.
        </h2>

        <p className="text-[#666B60] mt-6 leading-relaxed max-w-2xl mx-auto">
          Our vision is to make choosing furniture more visual
          and more personal. We're working towards giving customers
          more ways to explore different fabrics, colours, finishes
          and furniture configurations before making a purchase.
        </p>

        <Link
          to="/shop"
          className="inline-block mt-9 bg-[#66715A] text-white px-8 py-3 rounded-md hover:bg-[#333C32] transition-colors duration-300"
        >
          Explore the collection
        </Link>

      </section>

    </main>
  )
}

export default About
