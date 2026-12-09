import Link from 'next/link';
import { ArrowRight, ExternalLink, Mail, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Reveal } from '@/components/reveal';

const WHATSAPP_URL = 'https://wa.me/6285342468951';
const LINKEDIN_URL = 'https://www.linkedin.com/in/mikail-arianos-30a268356/';
const EMAIL = 'arianosmikail5@gmail.com';

export default function Page() {
  return (
    <div className='mx-auto flex min-h-[75vh] w-full max-w-3xl flex-col items-center justify-center px-5 py-32 text-center'>
      <Reveal>
        <p className='font-medium text-muted-foreground text-sm uppercase tracking-widest'>
          Contact
        </p>
        <h1 className='mt-4 font-light text-4xl md:text-6xl'>
          Let&apos;s build something together.
        </h1>
        <p className='mx-auto mt-6 max-w-xl text-lg text-muted-foreground'>
          Have a project in mind, a role to fill, or just want to say hi? My inbox is always open —
          I&apos;ll get back to you as soon as I can.
        </p>
      </Reveal>

      <Reveal delay={0.15} className='mt-12 flex flex-wrap items-center justify-center gap-3'>
        <Button
          render={<Link href={`mailto:${EMAIL}`} />}
          nativeButton={false}
          className='group relative inline-flex items-center justify-center rounded-full bg-white/90 px-6 py-6 font-semibold text-neutral-900 transition-all duration-300 hover:bg-white hover:pr-14'
        >
          <span>{EMAIL}</span>
          <Mail className='absolute top-1/2 right-5 h-4 w-4 translate-x-4 -translate-y-1/2 opacity-0 transition-all duration-300 ease-out group-hover:translate-x-0 group-hover:opacity-100' />
        </Button>
        <Button
          render={<Link href={WHATSAPP_URL} target='_blank' rel='noopener noreferrer' />}
          nativeButton={false}
          className='group relative inline-flex items-center justify-center rounded-full bg-neutral-800/60 px-6 py-6 font-semibold text-neutral-100 transition-all duration-300 hover:bg-neutral-800 hover:pr-14'
        >
          <span>WhatsApp</span>
          <MessageCircle className='absolute top-1/2 right-5 h-4 w-4 translate-x-4 -translate-y-1/2 opacity-0 transition-all duration-300 ease-out group-hover:translate-x-0 group-hover:opacity-100' />
        </Button>
        <Button
          render={<Link href={LINKEDIN_URL} target='_blank' rel='noopener noreferrer' />}
          nativeButton={false}
          className='group relative inline-flex items-center justify-center rounded-full bg-neutral-800/60 px-6 py-6 font-semibold text-neutral-100 transition-all duration-300 hover:bg-neutral-800 hover:pr-14'
        >
          <span>LinkedIn</span>
          <ExternalLink className='absolute top-1/2 right-5 h-4 w-4 translate-x-4 -translate-y-1/2 opacity-0 transition-all duration-300 ease-out group-hover:translate-x-0 group-hover:opacity-100' />
        </Button>
      </Reveal>

      <Reveal delay={0.3} className='mt-16'>
        <p className='inline-flex items-center gap-2 text-muted-foreground text-sm'>
          Prefer email?{' '}
          <Link href={`mailto:${EMAIL}`} className='underline underline-offset-4'>
            {EMAIL}
          </Link>
          <ArrowRight className='h-3.5 w-3.5' />
        </p>
      </Reveal>
    </div>
  );
}
