-- Idempotent seed for Assemble's public portfolio demo room (/o/demo-beach-day)
do $$
declare
  v_result jsonb;
  v_outing_id uuid;
  v_maya_id uuid;
  v_jordan_id uuid;
  v_tomi_id uuid;
  v_sam_id uuid;
  v_date1_id uuid;
  v_date2_id uuid;
  v_place1_id uuid;
  v_place2_id uuid;
begin
  if exists (select 1 from public.outings where slug = 'demo-beach-day') then
    return;
  end if;

  v_result := public.create_outing_room(
    'demo-beach-day',
    'Saturday beach afternoon',
    'beach',
    'teal',
    array['date_poll', 'place_poll', 'bring_list', 'notes'],
    array['Cooler & ice', 'Sunscreen', 'Extra towels', 'Portable speaker', 'Cold fruit & snacks'],
    'Meet near lifeguard stand 3 around 1:00 PM. Street parking fills fast after noon.',
    'Maya',
    'assemble-demo-host-token',
    'assemble-demo-maya-token'
  );

  v_outing_id := (v_result ->> 'outing_id')::uuid;
  v_maya_id := (v_result ->> 'host_participant_id')::uuid;

  v_jordan_id := public.join_outing_room(
    v_outing_id,
    'Jordan',
    'coral',
    'assemble-demo-jordan-token'
  );
  v_tomi_id := public.join_outing_room(
    v_outing_id,
    'Tomi',
    'sage',
    'assemble-demo-tomi-token'
  );
  v_sam_id := public.join_outing_room(
    v_outing_id,
    'Sam',
    'cobalt',
    'assemble-demo-sam-token'
  );

  perform public.update_participant_rsvp(
    v_outing_id,
    v_sam_id,
    'assemble-demo-sam-token',
    'maybe'
  );

  -- Date options & votes
  v_date1_id := public.add_outing_poll_option(
    v_outing_id,
    v_maya_id,
    'assemble-demo-maya-token',
    'date',
    'Sat, Jul 18 at 1:00 PM',
    'Sunny 27°C forecast'
  );
  v_date2_id := public.add_outing_poll_option(
    v_outing_id,
    v_jordan_id,
    'assemble-demo-jordan-token',
    'date',
    'Sun, Jul 19 at 11:30 AM',
    'Beat the afternoon traffic'
  );

  perform public.toggle_outing_poll_vote(v_outing_id, v_date1_id, v_jordan_id, 'assemble-demo-jordan-token');
  perform public.toggle_outing_poll_vote(v_outing_id, v_date1_id, v_tomi_id, 'assemble-demo-tomi-token');
  perform public.toggle_outing_poll_vote(v_outing_id, v_date2_id, v_sam_id, 'assemble-demo-sam-token');

  -- Beach spot options & votes
  v_place1_id := public.add_outing_poll_option(
    v_outing_id,
    v_maya_id,
    'assemble-demo-maya-token',
    'place',
    'North Cove Beach',
    'Wide sandy stretch, volleyball nets nearby',
    'https://www.google.com/maps/search/?api=1&query=Santa%20Monica%20State%20Beach#coords=34.009246,-118.497604'
  );
  v_place2_id := public.add_outing_poll_option(
    v_outing_id,
    v_tomi_id,
    'assemble-demo-tomi-token',
    'place',
    'Lighthouse Point',
    'Quieter tide pools, 10 min further north',
    'https://www.google.com/maps/search/?api=1&query=Point%20Dume%20Beach#coords=34.001428,-118.806839'
  );

  perform public.toggle_outing_poll_vote(v_outing_id, v_place1_id, v_jordan_id, 'assemble-demo-jordan-token');
  perform public.toggle_outing_poll_vote(v_outing_id, v_place1_id, v_sam_id, 'assemble-demo-sam-token');

  -- Claim a couple of starter items
  update public.checklist_items
  set claimed_by = v_maya_id
  where outing_id = v_outing_id and label = 'Cooler & ice';

  update public.checklist_items
  set claimed_by = v_jordan_id
  where outing_id = v_outing_id and label = 'Cold fruit & snacks';

  -- Starter comments
  perform public.add_outing_comment(
    v_outing_id,
    v_maya_id,
    'assemble-demo-maya-token',
    'Dropped the two best beach spots above—vote by Thursday night so we know where to park!'
  );
  perform public.add_outing_comment(
    v_outing_id,
    v_jordan_id,
    'assemble-demo-jordan-token',
    'I can fit three people in my car leaving from Midtown around 12:15.'
  );
end;
$$;
