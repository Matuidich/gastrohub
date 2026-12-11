import { Link } from "react-router-dom";
import { homeHeroSizes, steakImage } from "../assets/steakImage";
import DishImage from "../components/DishImage";

const highlights = [
  { image: "/images/ensalada-quinua.webp", title: "Ensalada de quinua", description: "Quinua, aguacate y vegetales frescos.", category: "Entradas" },
  { image: "/images/pasta-pesto.webp", title: "Pasta al pesto", description: "Albahaca fresca y tomates cherry.", category: "Principales" },
  { image: "/images/tiramisu.webp", title: "Tiramisú", description: "Mascarpone, café y cacao.", category: "Postres" },
];

export default function HomePage() {
  return (
    <main id="contenido" className="home" tabIndex={-1}>
      <section className="hero shell" aria-labelledby="hero-title">
        <div className="hero-copy">
          <p className="eyebrow">Cocina de inspiración boliviana</p>
          <h1 id="hero-title">Cocina para <em>compartir.</em></h1>
          <p>Del ají de la casa a la quinua andina, nuestra carta reúne sabores locales y platos para disfrutar alrededor de la mesa.</p>
          <div className="hero-actions">
            <Link className="button primary" to="/menu">Explorar el menú <span aria-hidden="true">↗</span></Link>
            <a className="text-link" href="#la-carta">Conoce la carta</a>
          </div>
        </div>
        <img className="hero-image" {...steakImage} sizes={homeHeroSizes}
          alt="Bife a la brasa con papas doradas, tomates y ají rojo" fetchPriority="high" />
      </section>

      <section id="la-carta" className="shell home-section" aria-labelledby="carta-title">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Nuestra carta</p>
            <h2 id="carta-title">De la entrada al postre</h2>
          </div>
          <Link className="text-link" to="/menu">Ver carta y disponibilidad <span aria-hidden="true">↗</span></Link>
        </div>
        <div className="dish-grid">
          {highlights.map((dish) => (
            <article className="dish-card" key={dish.title}>
              <DishImage src={dish.image} alt={dish.title} />
              <div className="dish-body">
                <p className="eyebrow">{dish.category}</p>
                <h3>{dish.title}</h3>
                <p>{dish.description}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="about-band" aria-labelledby="mesa-title">
        <div className="shell about-inner">
          <div>
            <p className="eyebrow">En GastroHub</p>
            <h2 id="mesa-title">De la cocina a tu mesa</h2>
          </div>
          <p>Consulta los ingredientes, los precios y la disponibilidad antes de elegir. Una vez registrado el pedido, puedes seguir el detalle y su estado por número de mesa.</p>
          <Link className="button secondary" to="/pedidos">Consultar pedidos</Link>
        </div>
      </section>
    </main>
  );
}
