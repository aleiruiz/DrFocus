FROM denoland/deno:2.5.6
WORKDIR /app
COPY packages/contracts/src packages/contracts/src
COPY supabase/functions/plan supabase/functions/plan
COPY server server
WORKDIR /app/server
RUN deno cache --config deno.json main.ts participants.ts
RUN mkdir -p /data && chown deno:deno /data
USER deno
VOLUME /data
EXPOSE 8000
CMD ["deno", "task", "start"]
