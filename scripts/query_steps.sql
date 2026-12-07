
--select distinct step_type from steps;

--select distinct step_format from steps;

--select * from steps limit 10;

select * from
    (
        select
            step_type,
            row_number() over (
                partition by step_type
                order by idx asc
            ) as row_number,
            metadata,
            step_payload
        from steps as s
    )
where row_number >= 1 and row_number <= 5

