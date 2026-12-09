import { Reveal } from '@/components/reveal';
import { ServiceCard } from '../_components/service-card';
import { services } from './service-section';


export function ServiceSection() {
    return (
        <div className='mt-45 w-full'>
            <div className='container mx-auto'>
                <div className='font-semibold text-muted-foreground text-xs uppercase'>
                    <Reveal>
                        <p>SERVICES</p>
                    </Reveal>
                </div>

                <div className="mx-auto mt-20 grid w-full max-w-6xl grid-cols-1 gap-6 px-4 md:grid-cols-2">
                    {services.map((service, index) => (
                        <Reveal key={service.id} delay={index * 0.15} className="h-full min-w-0">
                            <ServiceCard {...service} />
                        </Reveal>
                    ))}
                </div>
            </div>
        </div>
    );
}
