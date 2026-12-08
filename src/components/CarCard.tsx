import { Link } from 'react-router-dom';
import { Heart, ArrowUpRight, Fuel, Gauge, Settings2, Play } from 'lucide-react';
import type { Car } from '../lib/data';
import { money } from '../lib/data';
import { useApp } from '../lib/context';
export default function CarCard({ car }: { car: Car }) {
  const { saved, toggleSaved } = useApp();
  return (
    <article className="car-card">
      <div className="car-image">
        <Link to={`/cars/${car.id}`}>
          <img
            src={car.images[0] || '/images/inventory/bmw-x1-2019/78039696_Image_1.jpg'}
            alt={`${car.year} ${car.brand} ${car.model}${car.sample ? ' — illustrative sample photo' : ''}`}
            loading="lazy"
          />
        </Link>
        <span className="car-tag">
          {car.fuel === 'Hybrid' ? 'Hybrid' : car.year >= 2023 ? 'Just arrived' : 'Featured'}
        </span>
        <button
          className={`save-button ${saved.includes(car.id) ? 'is-saved' : ''}`}
          aria-label={`${saved.includes(car.id) ? 'Unsave' : 'Save'} ${car.brand} ${car.model}`}
          aria-pressed={saved.includes(car.id)}
          onClick={() => toggleSaved(car.id)}
        >
          <Heart size={17} fill={saved.includes(car.id) ? 'currentColor' : 'none'} />
        </button>
        {car.images[0]?.includes('reference') && (
          <span className="reference-tag">Model reference</span>
        )}
        {car.video_id && (
          <Link to={`/cars/${car.id}#video`} className="video-tag">
            <Play size={11} fill="currentColor" /> Video tour
          </Link>
        )}
      </div>
      <div className="car-info">
        <div className="car-eyebrow">
          {car.year} <span>•</span> {car.body}
          {car.sample && <span className="sample-label">Sample</span>}
        </div>
        <Link to={`/cars/${car.id}`} className="car-title">
          {car.brand} {car.model}
        </Link>
        <div className="car-specs">
          <span>
            <Gauge size={14} />
            {car.mileage_display ||
              (car.mileage === null
                ? 'Mileage pending'
                : `${(car.mileage / 1000).toFixed(1).replace('.0', '')}k km`)}
          </span>
          <span>
            <Fuel size={14} />
            {car.fuel}
          </span>
          <span>
            <Settings2 size={14} />
            {car.transmission}
          </span>
        </div>
        <div className="car-bottom">
          <div>
            <strong>{money(car.price)}</strong>
            <span>
              {car.price === null
                ? 'Enquire with the dealer'
                : car.price_is_estimate
                  ? 'Estimated asking price'
                  : car.sample
                    ? 'Illustrative price'
                    : 'Asking price'}
            </span>
          </div>
          <Link
            className="circle-link"
            to={`/cars/${car.id}`}
            aria-label={`View ${car.brand} ${car.model}`}
          >
            <ArrowUpRight size={21} />
          </Link>
        </div>
      </div>
    </article>
  );
}
