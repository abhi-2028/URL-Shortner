import UrlMobileCard from '../UrlMobileCard.jsx';
import { getLinkStatus } from './urlUtils.js';

const UrlListMobile = ({
  urls,
  copiedId,
  isFetching,
  toggleMutation,
  deleteMutation,
  onCopy,
  onOpenQr,
  onEdit,
  onRequestDelete,
}) => (
  <div className={`space-y-3 transition-opacity md:hidden ${isFetching ? 'opacity-75' : 'opacity-100'}`}>
    {urls.map((item) => {
      const status = getLinkStatus(item);
      const isTogglingThis =
        toggleMutation.isPending && toggleMutation.variables?.id === item.id;
      const isDeletingThis =
        deleteMutation.isPending && deleteMutation.variables === item.id;

      return (
        <UrlMobileCard
          key={item.id}
          item={item}
          status={status}
          isCopied={copiedId === item.id}
          isToggling={isTogglingThis}
          isDeleting={isDeletingThis}
          onCopy={() => onCopy(item.shortUrl, item.id)}
          onOpenQr={() => onOpenQr(item)}
          onToggleStatus={() =>
            toggleMutation.mutate({
              id: item.id,
              isActive: item.isActive === false,
            })
          }
          onEdit={() => onEdit(item)}
          onRequestDelete={() => onRequestDelete(item)}
        />
      );
    })}
  </div>
);

export default UrlListMobile;
