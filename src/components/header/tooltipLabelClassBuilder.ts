import { StudyStatus } from '@/shared/types/common/StudyStatus.type.ts';
import clsx from 'clsx';

const COMMON_HEADER_CLASSES = "text-ellipsis overflow-hidden max-w-xs text-text-m cursor-pointer";
const STUDY_GENERATED = '!text-content-brand-default group-hover:!text-content-brand-default';
const STUDY_ERROR = '!text-content-critical group-hover:!text-content-critical';
const STUDY_IN_PROGRESS = '!text-content-primary group-hover:!text-content-primary';

export const tooltipLabelClassBuilder = (studyStatus: StudyStatus) => clsx(
   COMMON_HEADER_CLASSES,
   {
    [STUDY_GENERATED]: studyStatus === StudyStatus.GENERATED,
    [STUDY_ERROR]: studyStatus === StudyStatus.ERROR,
    [STUDY_IN_PROGRESS]: studyStatus !== StudyStatus.GENERATED && studyStatus !== StudyStatus.ERROR,
    })