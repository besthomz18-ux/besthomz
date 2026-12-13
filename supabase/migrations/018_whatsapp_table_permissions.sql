grant select, insert, update, delete
on table public.whatsapp_accounts,
         public.whatsapp_sessions,
         public.whatsapp_customers,
         public.whatsapp_enquiries,
         public.whatsapp_messages,
         public.whatsapp_auto_reply_settings,
         public.whatsapp_followups,
         public.whatsapp_message_templates,
         public.whatsapp_campaigns,
         public.whatsapp_campaign_contacts,
         public.whatsapp_import_history,
         public.whatsapp_activity_logs,
         public.whatsapp_global_settings
to authenticated;

grant all privileges
on table public.whatsapp_accounts,
         public.whatsapp_sessions,
         public.whatsapp_customers,
         public.whatsapp_enquiries,
         public.whatsapp_messages,
         public.whatsapp_auto_reply_settings,
         public.whatsapp_followups,
         public.whatsapp_message_templates,
         public.whatsapp_campaigns,
         public.whatsapp_campaign_contacts,
         public.whatsapp_import_history,
         public.whatsapp_activity_logs,
         public.whatsapp_global_settings
to service_role;
