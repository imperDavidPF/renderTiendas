import { ChevronLeft, ChevronRight, Home } from 'lucide-react';
import SceneContainer from '../layout/SceneContainer';
import { useCallback, useEffect, useState } from 'react';
import {motion} from 'framer-motion'
import imgCubetas from '../../public/img/imgCubetas.png';
import imgImper from '../../public/slider/Impermeabilizantes.webp';
import imgPinta from '../../public/slider/Pinturas.webp';
import imgConcreto from '../../public/slider/Productos_para_Concreto.webp';
import imgSelladores from '../../public/slider/Selladores_1.webp';

const HomePage = () => {

  const [currentSlide, setCurrentSlide] = useState(0);
  const [isInView, setIsInView] = useState(false);

  // Activar animación al cargar la página
  useEffect(() => {
    // Pequeño delay para asegurar que el DOM esté listo
    const timer = setTimeout(() => {
      setIsInView(true);
    }, 100);
    
    return () => clearTimeout(timer);
  }, []);

  const slides = [
    {
      id: 1,
      title: 'Impermeabiliza',
      description: 'Protección absoluta que desafía al tiempo y a los elementos, asegurando espacios secos y seguros por años.',
      bgImage: imgImper
    },
    {
      id: 2,
      title: "Pinta",
      description: "Explora conceptos de diseño innovadores que combinan funcionalidad y estética.",
      bgImage: imgPinta
    },
    {
      id: 3,
      title: "Construye",
      description: "Soluciones sostenibles para un futuro mejor. Comprometidos con el medio ambiente.",
      bgImage: imgConcreto
    },
    {
      id: 4,
      title: "Sella",
      description: "Soluciones sostenibles para un futuro mejor. Comprometidos con el medio ambiente.",
      bgImage: imgSelladores
    },
  ];

  const nextSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev + 1) % slides.length)
  }, [slides.length]);

  const prevSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  }, [slides.length]);

  useEffect(() => {
    const interval = setInterval(nextSlide, 6000);
    return () => clearInterval(interval);
  }, [nextSlide]);
  
  const goToSlide = (index: number) => {
    setCurrentSlide(index);
  }

  return (
    <div className="min-h-screen bg-gradient-to-right from-gray-50 to-gray-100 overflow-x-hidden">
      <div className=" mx-auto relative">
        {/* Header con animaciones */}

      <div className="bg-[#4A8B2C] w-full relative z-10">
        <div className="w-250 mx-auto pt-10 pb-10">
          <motion.h1
            initial={{ opacity: 0, x: -50 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
            className="text-5xl uppercase text-white font-bold"
          >
            Soluciones Integrales
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, x: -50 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.8, ease: "easeOut", delay: 0.4 }}
            className="text-white text-3xl italic"
          >
            del piso al techo
          </motion.p>
        </div>
      </div>

      {/* Sección naranja */}
      <div className="bg-[#EE7624] w-full relative z-10">
        <div className="w-250 mx-auto pt-3 pb-3">
          <motion.p
            initial={{ opacity: 0, x: -50 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.8, ease: "easeOut", delay: 0.6 }}
            className="text-white text-lg w-150"
          >
            Explora nuestro catálogo interactivo y encuentra la solución ideal para tu proyecto, sin importar el tipo de edificación.
          </motion.p>
        </div>
      </div>

      {/* Imagen con animación desde la derecha */}
      <motion.img
        initial={{ opacity: 0, x: 100 }}
        animate={isInView ? { opacity: 1, x: 0 } : {}}
        transition={{ 
          duration: 1, 
          ease: "easeOut", 
          delay: 0.3,
          type: "spring",
          stiffness: 50
        }}
        src={imgCubetas}
        alt="img cubetas"
        className="absolute top-10 w-100 right-0.5 z-20"
      />

        {/* Panel principal con la escena */}
        <div className="w-full mx-auto relative z-10">
          <SceneContainer height="auto" />
        </div>

        <section className="min-h-[40vh] flex flex-col items-center justify-center bg-[#EE7624] p-6 relative z-10">
          <div className="flex flex-col md:flex-row items-center justify-center gap-6 md:gap-8 max-w-6xl w-full">
            
            {/* Contenedor del icono con efecto visual */}
            <div className="relative">
              {/* Anillo animado con gradiente */}
              <div className="absolute -inset-4 rounded-full bg-linear-to-r from-[#4A8B2C] to-[#c7d841] opacity-30 animate-pulse"></div>
              
              {/* Icono central */}
              <div className="relative w-32 h-32 rounded-full bg-linear-to-br from-gray-900 to-gray-800 flex items-center justify-center shadow-2xl border border-gray-700 hover:scale-105 transition-transform duration-300">
                <Home 
                  className="text-white"
                  size={48}
                  strokeWidth={1.5}
                />
              </div>
            </div>

            {/* Contenedor del texto */}
            <div className="text-center md:text-left max-w-2xl">
              <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-white mb-3 md:mb-4">
                ENCUENTRA TU PRODUCTO IDEAL
              </h2>
              <p className="text-lg md:text-xl text-white/90">
                Te ayudamos a elegir la mejor solución para tu proyecto.
              </p>
            </div>

          </div>
        </section>

        <section className='min-h-[60vh] relative overflow-hidden bg-[#EE7624]'>
          {/**Slider principal */}
          <div className='relative h-[60vh]'>
            {
              slides.map((slide, index) => (
                <div
                  key={slide.id}
                  className={`absolute inset-0 transition-all duration-1000 ease-in-out ${
                    index === currentSlide
                    ? 'opacity-100 translate-x-0'
                    : index < currentSlide
                    ? 'opacity-0 -translate-x-full'
                    : 'opacity-0 translate-x-full'
                  }`}
                >
                  <div
                    className='absolute inset-0 bg-cover bg-center'
                    style={{backgroundImage: `url(${slide.bgImage})`}}
                  >
                    <div className='absolute inset-0 bg-black/60'></div>
                  </div>

                  {/**Contenido del slide */}
                  <div className='relative h-full flex flex-col items-center justify-center px-4'>
                    <div className='text-center max-w-4xl mx-auto'>
                      <h2 className='text-5xl uppercase md:text-5xl font-bold text-white mb-6 animate-fade-in-up'>
                        {slide.title}
                      </h2>
                      <p className='text-xl font-bold text-gray-200 mb-8 animate-fade-in-up delay-300'>
                        {slide.description}
                      </p>

                      <button className="px-8 py-3 bg-white text-[#EE7624] font-bold rounded-full hover:bg-gray-100 active:scale-95 transition-all duration-200 shadow-lg">
                        VER PRODUCTOS
                      </button>

                    </div>
                  </div>
                </div>
              ))}
          </div>

          <button
            onClick={prevSlide}
            className='absolute left-4 top-1/2 transform -translate-y-1/2 z-20 p-3 rounded-full bg-black/30 text-white hover:bg-black/50 transition-colors'
          >
            <ChevronLeft size={34} />
              
          </button>
          <button
            onClick={nextSlide}
            className='absolute right-4 top-1/2  transform -translate-y-1/2 z-20 p-3 rounded-full bg-black/30 text-white hover:bg-black/50 transition-colors'
          >
            <ChevronRight   size={34}/>
          </button>

          {/**Indicadores dots */}
          <div className='absolute bottom-6 left-1/2 transform -translate-x-1/2 z-20 flex space-x-3'>
            {
              slides.map((_, index) => (
                <button
                key={index}
                onClick={() => goToSlide(index)}
                className={`w-3 h-3 rounded-full transition-all duration-300 
                  ${
                    index === currentSlide
                    ? 'bg-white w-8'
                    : 'bg-white/50 hover:bg-white/80'
                  }
                  `}
                >
                </button>
              ))
            }
          </div>
        </section>
      </div>
    </div>
  );
};

export default HomePage;