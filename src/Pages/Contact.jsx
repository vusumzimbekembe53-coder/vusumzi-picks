
import React, { useState } from 'react'

const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: 'Product enquiry',
    message: '',
  })

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    const whatsappMessage = `
Hello Vusumzipicks!

Name: ${formData.name}
Email: ${formData.email}
Enquiry: ${formData.subject}

Message:
${formData.message}
    `.trim()

    const whatsappURL = `https://wa.me/27699303923?text=${encodeURIComponent(whatsappMessage)}`

    window.open(whatsappURL, '_blank', 'noopener,noreferrer')
  }

  return (
    <main className="bg-[#F5F3EB] text-[#333C32] min-h-screen">

      {/* Introduction */}
      <section className="text-center px-6 py-16 md:py-20 max-w-3xl mx-auto">

        <p className="uppercase tracking-[0.2em] text-sm text-[#66715A] mb-4">
          Get in touch
        </p>

        <h1 className="font-serif text-4xl md:text-6xl">
          We'd love to hear from you.
        </h1>

        <p className="text-[#666B60] mt-6 leading-relaxed">
          Have a question about a piece in our collection, delivery,
          or something else? Send us a message and we'll be happy to help.
        </p>

      </section>

      {/* Contact Content */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-12 px-6 md:px-12 pb-20 max-w-7xl mx-auto">

        {/* Contact Information */}
        <div className="space-y-10">

          <div>
            <h2 className="font-serif text-3xl mb-4">
              Let's talk.
            </h2>

            <p className="text-[#666B60] leading-relaxed">
              Choosing furniture is personal. If you need more information
              before making a decision, we're here to help.
            </p>
          </div>

          <div>
            <h3 className="font-semibold mb-2">
              WhatsApp
            </h3>

            <a
              href="https://wa.me/27699303923"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#66715A] hover:text-[#B78C6C] transition-colors"
            >
              Chat with us on WhatsApp
            </a>
          </div>

          <div>
            <h3 className="font-semibold mb-2">
              Location
            </h3>

            <p className="text-[#666B60]">
              Johannesburg, South Africa
            </p>
          </div>

          <div className="bg-[#EAE8DD] p-7 rounded-lg">
            <p className="font-serif text-xl mb-3">
              Need help choosing?
            </p>

            <p className="text-sm text-[#666B60] leading-relaxed">
              Tell us what you're looking for. We'll help you find
              the right place to start.
            </p>
          </div>

        </div>

        {/* Contact Form */}
        <div className="bg-white p-6 md:p-9 rounded-lg shadow-sm">

          <h2 className="font-serif text-2xl mb-7">
            Send us a message
          </h2>

          <form onSubmit={handleSubmit} className="space-y-5">

            <div>
              <label htmlFor="name" className="block text-sm font-medium mb-2">
                Your name
              </label>

              <input
                id="name"
                name="name"
                type="text"
                value={formData.name}
                onChange={handleChange}
                required
                placeholder="Enter your name"
                className="w-full border border-[#D8D8CC] rounded-md px-4 py-3 outline-none focus:border-[#66715A]"
              />
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium mb-2">
                Email address
              </label>

              <input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                required
                placeholder="you@example.com"
                className="w-full border border-[#D8D8CC] rounded-md px-4 py-3 outline-none focus:border-[#66715A]"
              />
            </div>

            <div>
              <label htmlFor="subject" className="block text-sm font-medium mb-2">
                What can we help with?
              </label>

              <select
                id="subject"
                name="subject"
                value={formData.subject}
                onChange={handleChange}
                className="w-full border border-[#D8D8CC] rounded-md px-4 py-3 bg-white outline-none focus:border-[#66715A]"
              >
                <option>Product enquiry</option>
                <option>Product availability</option>
                <option>Delivery question</option>
                <option>Custom furniture</option>
                <option>Order assistance</option>
                <option>Other</option>
              </select>
            </div>

            <div>
              <label htmlFor="message" className="block text-sm font-medium mb-2">
                Your message
              </label>

              <textarea
                id="message"
                name="message"
                value={formData.message}
                onChange={handleChange}
                required
                rows="5"
                placeholder="Tell us how we can help..."
                className="w-full border border-[#D8D8CC] rounded-md px-4 py-3 outline-none focus:border-[#66715A] resize-none"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-[#66715A] text-white py-3 rounded-md hover:bg-[#333C32] transition-colors duration-300 cursor-pointer"
            >
              Send via WhatsApp
            </button>

            <p className="text-xs text-[#888B80] text-center">
              Your message will open in WhatsApp so you can review and send it.
            </p>

          </form>

        </div>

      </section>

    </main>
  )
}

export default Contact
