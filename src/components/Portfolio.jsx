import React from "react";
import { FiGithub, FiExternalLink } from "react-icons/fi";
import { motion as Motion } from "framer-motion";
import chatAppImage from "../assets/projects/realtime-chat-app.png";
import foodDeliveryImage from "../assets/projects/food-delivery-platform.png";

const projectData = [
  {
    image: chatAppImage,
    title: "Real-time Chat App",
    desc: "Full-stack MERN chat application with Socket.io for real-time messaging, JWT authentication, and MongoDB for data persistence.",
    tags: ["React", "Node.js", "MongoDB", "Socket.io", "JWT"],
    link: "https://github.com/Umarsidd",
    github: "https://github.com/Umarsidd",
  },
  {
    image: "https://images.unsplash.com/photo-1557821552-17105176677c?auto=format&fit=crop&q=80&w=800",
    title: "E-Commerce Platform",
    desc: "Full-featured e-commerce solution with product management, order tracking, payment integration and admin dashboard.",
    tags: ["React", "Node.js", "Express", "MongoDB", "Stripe"],
    link: "https://github.com/Umarsidd",
    github: "https://github.com/Umarsidd",
  },
  {
    image: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&q=80&w=800",
    title: "Cloud Dashboard",
    desc: "Enterprise cloud monitoring dashboard built during TCS internship. Includes Power BI integration and real-time analytics.",
    tags: ["React", "TypeScript", "GCP", "Power BI", "Docker"],
    link: "https://github.com/Umarsidd",
    github: "https://github.com/Umarsidd",
  },
  {
    image: foodDeliveryImage,
    title: "Food Delivery Platform",
    desc: "Location-aware food ordering platform with real-time order tracking, restaurant management, and Razorpay payment gateway.",
    tags: ["React", "Node.js", "MongoDB", "Express", "Maps API"],
    link: "https://github.com/Umarsidd",
    github: "https://github.com/Umarsidd",
  },
  {
    image: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&q=80&w=800",
    title: "Microservices API Gateway",
    desc: "Scalable microservices architecture with API gateway, service discovery, load balancing and Kubernetes orchestration.",
    tags: ["Node.js", "Kubernetes", "Docker", "REST APIs", "Redis"],
    link: "https://github.com/Umarsidd",
    github: "https://github.com/Umarsidd",
  },
  {
    image: "https://images.unsplash.com/photo-1555949963-aa79dcee981c?auto=format&fit=crop&q=80&w=800",
    title: "DevOps CI/CD Pipeline",
    desc: "Automated CI/CD pipeline using Jenkins, Docker, and AWS for continuous integration and zero-downtime deployments.",
    tags: ["Jenkins", "Docker", "AWS", "Git", "Nginx"],
    link: "https://github.com/Umarsidd",
    github: "https://github.com/Umarsidd",
  },
];

const Portfolio = () => {
  return (
    <section id="projects" className="relative overflow-hidden bg-[#020202] py-24 px-6 md:px-12 lg:px-24 scroll-mt-24">
      {/* Background */}
      <div className="absolute inset-0 z-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.2) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.2) 1px, transparent 1px)', backgroundSize: '60px 60px' }}></div>
      
      <div className="max-w-7xl mx-auto text-center mb-20">
        <Motion.p 
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          className="text-blue-500 font-mono tracking-[0.4em] uppercase text-[10px] mb-4"
        >
          Project Showcase
        </Motion.p>
        <Motion.h2 
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          className="text-4xl md:text-6xl font-black text-white mb-8 uppercase tracking-tighter"
        >
          Selected Works<span className="text-blue-500">.</span>
        </Motion.h2>
        <Motion.p
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          className="text-gray-500 max-w-2xl mx-auto font-light text-sm leading-relaxed"
        >
          10+ production-level projects built with modern tech stack. From real-time applications to enterprise cloud solutions.
        </Motion.p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {projectData.map((project, index) => (
          <Motion.div
            key={project.title}
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            whileHover={{ y: -8 }}
            className="group relative overflow-hidden rounded-[2rem] bg-white/5 border border-white/10 hover:border-blue-500/30 transition-all duration-300"
          >
            <div className="relative overflow-hidden aspect-[4/3] rounded-[1.5rem] m-2">
              <img 
                src={project.image} 
                alt={project.title} 
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-blue-500/20 opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
            </div>

            <div className="p-7">
              <h3 className="text-xl font-black text-white mb-2 tracking-tight uppercase">{project.title}</h3>
              <p className="text-gray-500 text-xs font-light leading-relaxed mb-4">{project.desc}</p>
              <div className="flex flex-wrap gap-2 mb-6">
                {project.tags.map((tag) => (
                  <span key={tag} className="text-[9px] uppercase tracking-widest font-mono px-3 py-1 bg-white/10 text-blue-300 rounded-full">
                    {tag}
                  </span>
                ))}
              </div>
              <div className="flex gap-4">
                <a href={project.github} target="_blank" rel="noopener noreferrer" aria-label="Github Repository" className="p-3 bg-white/5 text-white rounded-xl hover:bg-blue-600 transition-all border border-white/10">
                  <FiGithub size={18} />
                </a>
                <a href={project.link} target="_blank" rel="noopener noreferrer" aria-label="Live Demo" className="p-3 bg-white/5 text-white rounded-xl hover:bg-blue-600 transition-all border border-white/10">
                  <FiExternalLink size={18} />
                </a>
              </div>
            </div>
          </Motion.div>
        ))}
      </div>

      {/* GitHub CTA */}
      <Motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        className="text-center mt-16"
      >
        <a
          href="https://github.com/Umarsidd"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-3 px-10 py-4 border border-white/20 text-white font-mono text-[10px] uppercase tracking-[0.4em] hover:bg-white hover:text-black transition-all duration-300 rounded-sm"
        >
          <FiGithub size={16} />
          View All Projects on GitHub
        </a>
      </Motion.div>
    </section>
  );
};

export default Portfolio;
