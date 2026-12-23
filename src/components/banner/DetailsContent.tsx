/*
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 */

import { formatDateToDDMMYYYY } from '@/shared/utils/dateFormatter';
import { ProjectInfo, StudyDTO } from '@/shared/types';
import { useTranslation } from 'react-i18next';
import { StudyStatus } from '@/shared/types/common/StudyStatus.type.ts';
import { Button, Icon, Tooltip } from '@design-system-rte/react';
import StdTagList from '@common/base/StdTagList/StdTagList.tsx';
import { useUserDisplay } from '@/shared/hooks/useUserDisplay';

type DetailsContentProps = {
  content: StudyDTO | ProjectInfo;
  tagsList?: string[];
  onClickButton?: () => void;
};

export const DetailsContent = ({ content, onClickButton, tagsList }: DetailsContentProps) => {
  const { t } = useTranslation();
  const { fullname } = useUserDisplay(content?.createdBy ?? '');

  return (
    <header className="group flex w-full flex-col gap-1 rounded border border-border-divider bg-background-disabled p-2">
      {(content as ProjectInfo)?.description && (
        <div className="flex text-left break-words w-full">
          {(content as ProjectInfo).description}
        </div>
      )}
      <div className="flex flex-col w-full items-start justify-between font-light text-content-tertiary gap-2">
        <div className="flex w-full items-center justify-between gap-2">
          <div className="flex w-full items-center gap-1">
            <div className="font-normal">{`${t('pinned' in content ? 'projectDetails.@bannerProjectName' : 'studyDetails.@bannerStudyName')}: `}</div>
            <Tooltip alignment="end" position="right" label={content?.name}>
              <div className="md:max-w-screen-sm lg:max-w-screen-md xl:max-w-screen-md 2xl:max-w-screen-xl line-clamp-1 text-ellipsis">{content?.name}</div>
            </Tooltip>
          </div>
          {(('status' in content && content?.status !== StudyStatus.GENERATED) || 'studies' in content) && (
            <Button size="s" icon="edit" label={t('project.@edit')} onClick={onClickButton} hierarchy="text"></Button>
          )}
        </div>
        <div className="flex items-center gap-1">
        {(content as StudyDTO)?.horizon && (
          <>
            {/*<div>|</div>*/}
            <div className="flex items-center gap-1">
              <Icon name="timeline" />
              {(content as StudyDTO)?.horizon}
            </div>
            <div>|</div>
          </>
        )}
        <div className="flex items-center gap-1">
          <Icon name="history" />
          {formatDateToDDMMYYYY(content?.creationDate)}
          <div>|</div>
        </div>
        <div className="flex items-center gap-1">
          <Icon name="user" />
          {t('studyDetails.@bannerCreatedBy', { createdBy: fullname ?? '' })}
        </div>
        {tagsList?.length != null && tagsList.length > 0 && (
          <div className="flex min-w-32 items-center gap-1">
            <div>|</div> <StdTagList maxVisibleTags={3} tags={tagsList} />
          </div>
        )}
        </div>
      </div>
    </header>
  );
};

export default DetailsContent;
