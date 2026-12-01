'use client';

import {
  CameraIcon,
  CircleAlertIcon,
  ImageIcon,
  InfoIcon,
  LoaderCircleIcon,
  RotateCwIcon
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import React from 'react';

import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Link } from '@/i18n/navigation';
import { trackEvent } from '@/lib/analytics';
import { ContactSheet } from '@/modules/assistant/components/ContactSheet';
import { OperatorProvider } from '@/modules/assistant/components/OperatorContext';
import { CheckNote, OperatorLink } from '@/modules/assistant/components/Notices';
import { ProductMiniCard } from '@/modules/assistant/components/ProductMiniCard';

import type { ImageFileError, ImageSearchErrorKind, ImageSearchResult } from './api';

import {
  checkImageFile,
  ImageSearchError,
  LIST_LIMIT,
  MAX_NOTE_LENGTH,
  searchByImage
} from './api';

type Phase = 'error' | 'loading' | 'pick' | 'preview' | 'result';

const FILE_ERRORS: ImageSearchErrorKind[] = [
  'image_limit',
  'image_too_large',
  'invalid_image',
  'unsupported_type'
];

/** The text of an error: the photo's own errors have theirs, the others are the chat's usual ones. */
const errorKey = (kind: ImageSearchErrorKind) => {
  if (FILE_ERRORS.includes(kind)) return `imageSearch.status.${kind as ImageFileError}`;
  if (kind === 'limit') return 'assistant.limit';
  if (kind === 'rate') return 'assistant.rate';
  if (kind === 'offline') return 'assistant.offline';
  return 'assistant.error';
};

const Note = ({
  children,
  tone = 'info',
  role
}: {
  children: React.ReactNode;
  tone?: 'error' | 'info' | 'warning';
  role?: 'alert' | 'status';
}) => (
  <div
    className={
      tone === 'error'
        ? 'flex gap-2.5 rounded-lg border-l-[3px] border-[#D92D20] bg-[#FDECEC] px-3 py-2.5 text-[13px] leading-[18px] text-[#0F1620]'
        : tone === 'warning'
          ? 'flex gap-2.5 rounded-lg border-l-[3px] border-[#F5A524] bg-[#FFF8E6] px-3 py-2.5 text-[13px] leading-[18px] text-[#0F1620]'
          : 'flex gap-2.5 rounded-lg border-l-[3px] border-[#CBD2DB] bg-[#F5F6F8] px-3 py-2.5 text-[13px] leading-[18px] text-[#0F1620]'
    }
    role={role}
  >
    <span className='mt-px shrink-0'>
      {tone === 'error' ? (
        <CircleAlertIcon className='size-4 text-[#B42318]' />
      ) : (
        <InfoIcon className='size-4 text-[#6B7685]' />
      )}
    </span>
    <div className='grid min-w-0 flex-1 gap-2'>{children}</div>
  </div>
);

/**
 * The window of the search by a photo (BLD-587, the camera button of the search): pick a photo (the
 * camera or the gallery), a note, the answer as a list of up to 12 cards. It is loaded when the
 * button is pressed for the first time, so it costs the page nothing.
 */
export const ImageSearchDialog = ({ onClose }: { onClose: () => void }) => {
  const t = useTranslations();
  const cameraRef = React.useRef<HTMLInputElement>(null);
  const galleryRef = React.useRef<HTMLInputElement>(null);
  const abort = React.useRef<AbortController | null>(null);
  const [phase, setPhase] = React.useState<Phase>('pick');
  const [file, setFile] = React.useState<File | null>(null);
  const [preview, setPreview] = React.useState<string | null>(null);
  const [note, setNote] = React.useState('');
  const [result, setResult] = React.useState<ImageSearchResult | null>(null);
  const [errorKind, setErrorKind] = React.useState<ImageSearchErrorKind>('generic');
  const [contactOpen, setContactOpen] = React.useState(false);

  // the address of the chosen photo lives only while the photo is shown
  React.useEffect(() => {
    if (!file) {
      setPreview(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  React.useEffect(() => () => abort.current?.abort(), []);

  const pick = (event: React.ChangeEvent<HTMLInputElement>) => {
    const picked = event.target.files?.[0];
    event.target.value = '';
    if (!picked) return;

    const problem = checkImageFile(picked);
    if (problem) {
      setFile(null);
      setErrorKind(problem);
      setPhase('error');
      return;
    }
    setFile(picked);
    setResult(null);
    setPhase('preview');
  };

  const choose = (input: React.RefObject<HTMLInputElement | null>) => input.current?.click();

  const search = async () => {
    if (!file || phase === 'loading') return;
    abort.current?.abort();
    const controller = new AbortController();
    abort.current = controller;
    setPhase('loading');
    trackEvent('image_search_submit', {
      has_note: note.trim().length > 0,
      size_kb: Math.round(file.size / 1024),
      surface: 'search'
    });

    try {
      const answer = await searchByImage({
        image: file,
        note,
        limit: LIST_LIMIT,
        signal: controller.signal
      });
      setResult(answer);
      setPhase('result');
    } catch (caught) {
      if (controller.signal.aborted) return;
      setErrorKind(caught instanceof ImageSearchError ? caught.kind : 'generic');
      setPhase('error');
    }
  };

  const another = () => {
    setFile(null);
    setNote('');
    setResult(null);
    setPhase('pick');
  };

  const fileProblem = FILE_ERRORS.includes(errorKind);
  const noProducts = !!result && result.products.length === 0;

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        aria-describedby={undefined}
        className='max-h-[92dvh] gap-4 overflow-y-auto sm:max-w-md'
      >
        <OperatorProvider value={() => setContactOpen(true)}>
          <DialogHeader>
            <DialogTitle className='flex items-center gap-2 pr-6'>
              <CameraIcon className='text-primary size-5' />
              {t('imageSearch.title')}
            </DialogTitle>
          </DialogHeader>

          {/* two doors: the camera (a phone opens it) and the gallery */}
          <input
            accept='image/*'
            capture='environment'
            className='hidden'
            ref={cameraRef}
            type='file'
            onChange={pick}
          />
          <input accept='image/*' className='hidden' ref={galleryRef} type='file' onChange={pick} />

          {phase === 'pick' && (
            <div className='grid gap-3'>
              <Note>
                <span>{t('imageSearch.hint')}</span>
              </Note>
              <div className='grid grid-cols-2 gap-3'>
                {[
                  { key: 'camera', icon: CameraIcon, input: cameraRef },
                  { key: 'gallery', icon: ImageIcon, input: galleryRef }
                ].map(({ key, icon: Icon, input }) => (
                  <button
                    className='hover:border-primary hover:text-primary flex h-24 flex-col items-center justify-center gap-2 rounded-lg border px-2 text-center text-sm leading-tight font-medium transition-colors'
                    key={key}
                    type='button'
                    onClick={() => choose(input)}
                  >
                    <Icon className='size-6' />
                    {t(`imageSearch.${key}`)}
                  </button>
                ))}
              </div>
            </div>
          )}

          {file && phase !== 'pick' && phase !== 'result' && (
            <div className='grid gap-3'>
              {/* eslint-disable-next-line @next/next/no-img-element -- a local blob: next/image cannot show it */}
              {preview && (
                <img
                  alt={t('imageSearch.photoAlt')}
                  className='mx-auto max-h-56 rounded-lg border object-contain'
                  src={preview}
                />
              )}
              {phase === 'preview' && (
                <>
                  <Note>
                    <span>{t('imageSearch.hint')}</span>
                  </Note>
                  <div className='grid gap-1'>
                    <textarea
                      className='focus:border-primary min-h-16 w-full resize-none rounded-lg border bg-white px-3 py-2 text-sm outline-none placeholder:text-[#6B7685]'
                      maxLength={MAX_NOTE_LENGTH}
                      placeholder={t('imageSearch.notePlaceholder')}
                      value={note}
                      onChange={(event) => setNote(event.target.value)}
                    />
                    <span className='text-muted-foreground text-right text-[11px]'>
                      {note.length} / {MAX_NOTE_LENGTH}
                    </span>
                  </div>
                  <div className='grid grid-cols-2 gap-3'>
                    <Button variant='outline' onClick={another}>
                      {t('imageSearch.another')}
                    </Button>
                    <Button onClick={search}>{t('imageSearch.submit')}</Button>
                  </div>
                </>
              )}
              {phase === 'loading' && (
                <p
                  aria-live='polite'
                  className='text-muted-foreground flex items-center justify-center gap-2 py-2 text-sm'
                  role='status'
                >
                  <LoaderCircleIcon className='size-4 animate-spin' />
                  {t('imageSearch.analyzing')}
                </p>
              )}
            </div>
          )}

          {phase === 'error' && (
            <div className='grid gap-3'>
              <Note role='alert' tone='error'>
                <span>{t(errorKey(errorKind))}</span>
              </Note>
              <div className='grid grid-cols-2 gap-3'>
                <Button variant='outline' onClick={another}>
                  {t('imageSearch.another')}
                </Button>
                {!fileProblem && file && errorKind !== 'limit' && (
                  <Button onClick={search}>
                    <RotateCwIcon className='size-4' />
                    {t('assistant.retry')}
                  </Button>
                )}
              </div>
              {errorKind === 'limit' && <OperatorLink />}
            </div>
          )}

          {phase === 'result' && result && (
            <div className='grid gap-3'>
              {result.recognized && (
                <p className='text-sm font-medium'>
                  {t('imageSearch.recognized', { name: result.recognized })}
                </p>
              )}
              {result.lowConfidence && !noProducts && (
                <Note role='status' tone='warning'>
                  <span>{t('imageSearch.lowConfidence')}</span>
                </Note>
              )}
              {noProducts ? (
                <>
                  <Note role='status'>
                    <span>
                      {t(
                        `imageSearch.status.${result.status === 'found' ? 'no_match' : result.status}`
                      )}
                    </span>
                  </Note>
                  {result.status === 'no_match' ? (
                    <div className='flex flex-wrap items-center gap-3'>
                      <OperatorLink />
                      <Link
                        className='text-primary text-[13px] font-semibold hover:underline'
                        href='/catalog'
                        onClick={onClose}
                      >
                        {t('assistant.openCatalog')}
                      </Link>
                    </div>
                  ) : null}
                </>
              ) : (
                <>
                  <p className='text-muted-foreground text-xs'>{t('imageSearch.results')}</p>
                  <div className='grid gap-2'>
                    {result.products.map((product) => (
                      <ProductMiniCard
                        from='image_search'
                        key={product.id}
                        product={product}
                        onOpen={onClose}
                      />
                    ))}
                  </div>
                  <CheckNote
                    stockUnknown={result.products.some(
                      (product) => (product.stock_status ?? 'check') === 'check'
                    )}
                  />
                </>
              )}
              <Button variant='outline' onClick={another}>
                {t('imageSearch.another')}
              </Button>
            </div>
          )}

          {contactOpen && <ContactSheet onClose={() => setContactOpen(false)} />}
        </OperatorProvider>
      </DialogContent>
    </Dialog>
  );
};
