
select
    conversation_id as conversationId,
    title,
    preview,
    killed
from conversation_summaries
where killed = 0

