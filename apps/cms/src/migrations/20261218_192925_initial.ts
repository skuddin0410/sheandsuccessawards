import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_form_submissions_kind" AS ENUM('contact', 'sponsorship', 'newsletter');
  CREATE TYPE "public"."enum_form_submissions_status" AS ENUM('new', 'in-progress', 'done', 'spam');
  CREATE TYPE "public"."enum_sponsorship_packages_placement" AS ENUM('grid', 'champion');
  CREATE TYPE "public"."enum_faqs_pages" AS ENUM('home', 'categories', 'faq', 'nominate', 'privacy');
  CREATE TYPE "public"."enum_legal_pages_body_kind" AS ENUM('p', 'h2', 'h3', 'cookies');
  CREATE TYPE "public"."enum_legal_pages_slug" AS ENUM('privacy', 'terms-of-service');
  CREATE TYPE "public"."enum_users_roles" AS ENUM('admin', 'editor');
  CREATE TYPE "public"."enum_homepage_process_button_kind" AS ENUM('nominate', 'link', 'none');
  CREATE TYPE "public"."enum_homepage_steps_items_icon" AS ENUM('person', 'arrow', 'document', 'star');
  CREATE TYPE "public"."enum_contact_page_groups_icon" AS ENUM('mail', 'phone');
  CREATE TYPE "public"."enum_site_settings_socials_network" AS ENUM('facebook', 'instagram', 'x', 'linkedin', 'youtube', 'tiktok');
  CREATE TYPE "public"."enum_site_settings_nomination_status" AS ENUM('open', 'upcoming', 'closed');
  CREATE TYPE "public"."enum_navigation_footer_links_special" AS ENUM('deck', 'mediaKit');
  CREATE TABLE "form_submissions" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"kind" "enum_form_submissions_kind" NOT NULL,
  	"status" "enum_form_submissions_status" DEFAULT 'new' NOT NULL,
  	"summary" varchar,
  	"name" varchar,
  	"email" varchar,
  	"phone" varchar,
  	"company" varchar,
  	"topic" varchar,
  	"package" varchar,
  	"message" varchar,
  	"consent" varchar,
  	"page" varchar,
  	"notes" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "award_categories" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"anchor" varchar NOT NULL,
  	"tagline" varchar NOT NULL,
  	"description" varchar NOT NULL,
  	"image_id" integer,
  	"order" numeric DEFAULT 0,
  	"home_show" boolean DEFAULT false,
  	"home_featured" boolean DEFAULT false,
  	"home_order" numeric DEFAULT 0,
  	"home_eyebrow" varchar,
  	"home_title" varchar,
  	"home_text" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "judges" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"role" varchar NOT NULL,
  	"bio" varchar NOT NULL,
  	"photo_id" integer,
  	"year" varchar NOT NULL,
  	"order" numeric DEFAULT 0,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "sponsorship_packages_features" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar NOT NULL
  );
  
  CREATE TABLE "sponsorship_packages" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"heading" varchar,
  	"tagline" varchar NOT NULL,
  	"price" varchar NOT NULL,
  	"placement" "enum_sponsorship_packages_placement" DEFAULT 'grid' NOT NULL,
  	"order" numeric DEFAULT 0,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "team_members" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"role" varchar NOT NULL,
  	"bio" varchar NOT NULL,
  	"photo_id" integer,
  	"order" numeric DEFAULT 0,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "faqs_pages" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_faqs_pages",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "faqs" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"question" varchar NOT NULL,
  	"answer" varchar NOT NULL,
  	"link_label" varchar,
  	"link_href" varchar,
  	"order" numeric DEFAULT 0,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "legal_pages_body" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"kind" "enum_legal_pages_body_kind" DEFAULT 'p' NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "legal_pages" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"slug" "enum_legal_pages_slug" NOT NULL,
  	"lead" varchar,
  	"faq_show" boolean DEFAULT false,
  	"faq_heading" varchar,
  	"faq_text" varchar,
  	"faq_more_heading" varchar,
  	"faq_more_text" varchar,
  	"cta_show" boolean DEFAULT false,
  	"cta_line1" varchar,
  	"cta_line2" varchar,
  	"cta_text" varchar,
  	"seo_title" varchar,
  	"seo_description" varchar,
  	"seo_image_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "media" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"alt" varchar,
  	"source_url" varchar,
  	"prefix" varchar DEFAULT '',
  	"_objectkey" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric,
  	"sizes_thumbnail_url" varchar,
  	"sizes_thumbnail_width" numeric,
  	"sizes_thumbnail_height" numeric,
  	"sizes_thumbnail_mime_type" varchar,
  	"sizes_thumbnail_filesize" numeric,
  	"sizes_thumbnail_filename" varchar,
  	"sizes_portrait_url" varchar,
  	"sizes_portrait_width" numeric,
  	"sizes_portrait_height" numeric,
  	"sizes_portrait_mime_type" varchar,
  	"sizes_portrait_filesize" numeric,
  	"sizes_portrait_filename" varchar,
  	"sizes_card_url" varchar,
  	"sizes_card_width" numeric,
  	"sizes_card_height" numeric,
  	"sizes_card_mime_type" varchar,
  	"sizes_card_filesize" numeric,
  	"sizes_card_filename" varchar,
  	"sizes_medium_url" varchar,
  	"sizes_medium_width" numeric,
  	"sizes_medium_height" numeric,
  	"sizes_medium_mime_type" varchar,
  	"sizes_medium_filesize" numeric,
  	"sizes_medium_filename" varchar,
  	"sizes_large_url" varchar,
  	"sizes_large_width" numeric,
  	"sizes_large_height" numeric,
  	"sizes_large_mime_type" varchar,
  	"sizes_large_filesize" numeric,
  	"sizes_large_filename" varchar,
  	"sizes_xlarge_url" varchar,
  	"sizes_xlarge_width" numeric,
  	"sizes_xlarge_height" numeric,
  	"sizes_xlarge_mime_type" varchar,
  	"sizes_xlarge_filesize" numeric,
  	"sizes_xlarge_filename" varchar
  );
  
  CREATE TABLE "documents" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"prefix" varchar DEFAULT 'documents',
  	"_objectkey" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric
  );
  
  CREATE TABLE "users_roles" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_users_roles",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "users_sessions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"created_at" timestamp(3) with time zone,
  	"expires_at" timestamp(3) with time zone NOT NULL
  );
  
  CREATE TABLE "users" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"email" varchar NOT NULL,
  	"reset_password_token" varchar,
  	"reset_password_expiration" timestamp(3) with time zone,
  	"salt" varchar,
  	"hash" varchar,
  	"reset_password_requested_at" timestamp(3) with time zone,
  	"login_attempts" numeric DEFAULT 0,
  	"lock_until" timestamp(3) with time zone
  );
  
  CREATE TABLE "payload_kv" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"data" jsonb NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"global_slug" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"form_submissions_id" integer,
  	"award_categories_id" integer,
  	"judges_id" integer,
  	"sponsorship_packages_id" integer,
  	"team_members_id" integer,
  	"faqs_id" integer,
  	"legal_pages_id" integer,
  	"media_id" integer,
  	"documents_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "payload_preferences" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"value" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_preferences_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"users_id" integer
  );
  
  CREATE TABLE "payload_migrations" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"batch" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "homepage_moment_stats" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"value" varchar,
  	"label" varchar
  );
  
  CREATE TABLE "homepage_powered_issues" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"label" varchar,
  	"href" varchar
  );
  
  CREATE TABLE "homepage_process" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"tab" varchar,
  	"tagline" varchar,
  	"heading" varchar,
  	"text" varchar,
  	"button_kind" "enum_homepage_process_button_kind" DEFAULT 'link',
  	"button_label" varchar,
  	"button_href" varchar,
  	"button_new_tab" boolean,
  	"image_id" integer
  );
  
  CREATE TABLE "homepage_pillars_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"title" varchar,
  	"text" varchar
  );
  
  CREATE TABLE "homepage_steps_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"icon" "enum_homepage_steps_items_icon" DEFAULT 'person',
  	"title" varchar,
  	"text" varchar
  );
  
  CREATE TABLE "homepage" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"hero_heading" varchar,
  	"hero_text" varchar,
  	"hero_button_label" varchar,
  	"hero_button_href" varchar,
  	"hero_button_new_tab" boolean,
  	"hero_image_id" integer,
  	"moment_tagline" varchar,
  	"moment_heading" varchar,
  	"moment_text" varchar,
  	"moment_image_id" integer,
  	"powered_heading" varchar,
  	"origin_tagline" varchar,
  	"origin_heading" varchar,
  	"origin_text" varchar,
  	"origin_button_label" varchar,
  	"origin_button_href" varchar,
  	"origin_button_new_tab" boolean,
  	"origin_image_id" integer,
  	"impact_tagline" varchar,
  	"impact_heading" varchar,
  	"impact_text" varchar,
  	"impact_button_label" varchar,
  	"impact_button_href" varchar,
  	"impact_button_new_tab" boolean,
  	"impact_image_id" integer,
  	"pillars_tagline" varchar,
  	"pillars_heading" varchar,
  	"pillars_text" varchar,
  	"pillars_button_label" varchar,
  	"pillars_button_href" varchar,
  	"pillars_button_new_tab" boolean,
  	"timeline_tagline" varchar,
  	"timeline_heading" varchar,
  	"timeline_text" varchar,
  	"timeline_button_label" varchar,
  	"timeline_button_href" varchar,
  	"timeline_button_new_tab" boolean,
  	"categories_tagline" varchar,
  	"categories_heading" varchar,
  	"categories_text" varchar,
  	"steps_image_id" integer,
  	"cta_heading" varchar,
  	"cta_text_open" varchar,
  	"cta_text_closed" varchar,
  	"cta_button_label" varchar,
  	"cta_button_href" varchar,
  	"cta_button_new_tab" boolean,
  	"faq_heading" varchar,
  	"faq_text" varchar,
  	"faq_more_heading" varchar,
  	"faq_more_text" varchar,
  	"seo_title" varchar,
  	"seo_description" varchar,
  	"seo_image_id" integer,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "about_page_story" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"tab" varchar,
  	"tagline" varchar,
  	"heading" varchar,
  	"text" varchar,
  	"image_id" integer
  );
  
  CREATE TABLE "about_page_principles_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"title" varchar,
  	"text" varchar
  );
  
  CREATE TABLE "about_page_numbers_stats" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"value" varchar,
  	"label" varchar
  );
  
  CREATE TABLE "about_page_benefits_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"text" varchar
  );
  
  CREATE TABLE "about_page" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"hero_tagline" varchar,
  	"hero_heading" varchar,
  	"hero_text" varchar,
  	"hero_button_label" varchar,
  	"hero_button_href" varchar,
  	"hero_button_new_tab" boolean,
  	"hero_image_id" integer,
  	"team_tagline" varchar,
  	"team_heading" varchar,
  	"team_text" varchar,
  	"magazine_tagline" varchar,
  	"magazine_heading" varchar,
  	"magazine_text" varchar,
  	"magazine_button_label" varchar,
  	"magazine_button_href" varchar,
  	"magazine_button_new_tab" boolean,
  	"magazine_image_id" integer,
  	"why_now_heading" varchar,
  	"why_now_text" varchar,
  	"why_now_image_id" integer,
  	"principles_tagline" varchar,
  	"principles_heading" varchar,
  	"principles_text" varchar,
  	"principles_button_label" varchar,
  	"principles_button_href" varchar,
  	"principles_button_new_tab" boolean,
  	"numbers_tagline" varchar,
  	"numbers_heading" varchar,
  	"numbers_text" varchar,
  	"benefits_image_id" integer,
  	"cta_line1" varchar,
  	"cta_line2" varchar,
  	"cta_text" varchar,
  	"seo_title" varchar,
  	"seo_description" varchar,
  	"seo_image_id" integer,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "categories_page" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"hero_tagline" varchar,
  	"hero_heading" varchar,
  	"hero_text" varchar,
  	"hero_button_label" varchar,
  	"hero_button_href" varchar,
  	"hero_button_new_tab" boolean,
  	"hero_image_id" integer,
  	"intro_heading" varchar,
  	"intro_text" varchar,
  	"cta_line1" varchar,
  	"cta_line2" varchar,
  	"cta_text" varchar,
  	"cta_button_label" varchar,
  	"cta_button_href" varchar,
  	"cta_button_new_tab" boolean,
  	"faq_heading" varchar,
  	"faq_text" varchar,
  	"faq_more_heading" varchar,
  	"faq_more_text" varchar,
  	"seo_title" varchar,
  	"seo_description" varchar,
  	"seo_image_id" integer,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "sponsorship_page_reasons_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"text" varchar
  );
  
  CREATE TABLE "sponsorship_page_why_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"title" varchar,
  	"text" varchar
  );
  
  CREATE TABLE "sponsorship_page" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"hero_heading" varchar,
  	"hero_text" varchar,
  	"reasons_button_label" varchar,
  	"reasons_button_href" varchar,
  	"reasons_button_new_tab" boolean,
  	"reasons_image_id" integer,
  	"why_tagline" varchar,
  	"why_heading" varchar,
  	"why_text" varchar,
  	"why_button_label" varchar,
  	"why_button_href" varchar,
  	"why_button_new_tab" boolean,
  	"packages_tagline" varchar,
  	"packages_heading" varchar,
  	"packages_text" varchar,
  	"packages_champion_heading" varchar,
  	"inquiry_tagline" varchar,
  	"inquiry_heading" varchar,
  	"inquiry_text" varchar,
  	"inquiry_phone_line" varchar,
  	"cta_line1" varchar,
  	"cta_line2" varchar,
  	"cta_text" varchar,
  	"cta_deck_label" varchar,
  	"cta_button_label" varchar,
  	"cta_button_href" varchar,
  	"cta_button_new_tab" boolean,
  	"seo_title" varchar,
  	"seo_description" varchar,
  	"seo_image_id" integer,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "judging_page_standards_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"title" varchar,
  	"text" varchar
  );
  
  CREATE TABLE "judging_page" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"hero_heading" varchar,
  	"hero_text" varchar,
  	"intro_tagline" varchar,
  	"intro_heading" varchar,
  	"intro_text" varchar,
  	"intro_button_label" varchar,
  	"intro_button_href" varchar,
  	"intro_button_new_tab" boolean,
  	"intro_image_id" integer,
  	"standards_tagline" varchar,
  	"standards_heading" varchar,
  	"standards_text" varchar,
  	"panel_tagline" varchar,
  	"panel_heading" varchar,
  	"panel_text" varchar,
  	"panel_year" varchar DEFAULT '2026',
  	"panel_join_heading" varchar,
  	"panel_join_text" varchar,
  	"panel_join_button_label" varchar,
  	"panel_join_button_href" varchar,
  	"panel_join_button_new_tab" boolean,
  	"cta_heading" varchar,
  	"cta_text" varchar,
  	"seo_title" varchar,
  	"seo_description" varchar,
  	"seo_image_id" integer,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "faq_page" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"hero_heading" varchar,
  	"hero_text" varchar,
  	"faq_heading" varchar,
  	"faq_text" varchar,
  	"faq_more_heading" varchar,
  	"faq_more_text" varchar,
  	"cta_line1" varchar,
  	"cta_line2" varchar,
  	"cta_text" varchar,
  	"cta_button_label" varchar,
  	"cta_button_href" varchar,
  	"cta_button_new_tab" boolean,
  	"seo_title" varchar,
  	"seo_description" varchar,
  	"seo_image_id" integer,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "contact_page_groups_lines" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"href" varchar NOT NULL
  );
  
  CREATE TABLE "contact_page_groups" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"icon" "enum_contact_page_groups_icon" DEFAULT 'mail',
  	"title" varchar,
  	"text" varchar
  );
  
  CREATE TABLE "contact_page_form_topics" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar NOT NULL
  );
  
  CREATE TABLE "contact_page" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"hero_heading" varchar,
  	"hero_text" varchar,
  	"form_tagline" varchar,
  	"form_heading" varchar,
  	"form_text" varchar,
  	"form_email" varchar,
  	"form_phones" varchar,
  	"form_address" varchar,
  	"cta_line1" varchar,
  	"cta_line2" varchar,
  	"cta_text" varchar,
  	"cta_button_label" varchar,
  	"cta_button_href" varchar,
  	"cta_button_new_tab" boolean,
  	"seo_title" varchar,
  	"seo_description" varchar,
  	"seo_image_id" integer,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "nominate_page_how_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"text" varchar,
  	"link_label" varchar,
  	"link_href" varchar,
  	"link_new_tab" boolean
  );
  
  CREATE TABLE "nominate_page" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"hero_heading" varchar,
  	"hero_text" varchar,
  	"hero_image_id" integer,
  	"who_heading" varchar,
  	"who_text" varchar,
  	"who_button_label" varchar,
  	"who_button_href" varchar,
  	"who_button_new_tab" boolean,
  	"who_image_id" integer,
  	"how_image_id" integer,
  	"timeline_tagline" varchar,
  	"timeline_heading" varchar,
  	"timeline_text" varchar,
  	"timeline_button_label" varchar,
  	"timeline_button_href" varchar,
  	"timeline_button_new_tab" boolean,
  	"faq_heading" varchar,
  	"faq_text" varchar,
  	"faq_more_heading" varchar,
  	"faq_more_text" varchar,
  	"cta_heading" varchar,
  	"cta_text" varchar,
  	"cta_button_label" varchar,
  	"cta_button_href" varchar,
  	"cta_button_new_tab" boolean,
  	"seo_title" varchar,
  	"seo_description" varchar,
  	"seo_image_id" integer,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "site_settings_timeline" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"month" varchar,
  	"title" varchar,
  	"text" varchar
  );
  
  CREATE TABLE "site_settings_socials" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"network" "enum_site_settings_socials_network" NOT NULL,
  	"label" varchar NOT NULL,
  	"href" varchar NOT NULL
  );
  
  CREATE TABLE "site_settings" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"nomination_status" "enum_site_settings_nomination_status" DEFAULT 'closed' NOT NULL,
  	"nomination_year" numeric DEFAULT 2026,
  	"nomination_form_url" varchar,
  	"status_messages_open_title" varchar,
  	"status_messages_open_text" varchar,
  	"status_messages_upcoming_title" varchar,
  	"status_messages_upcoming_text" varchar,
  	"status_messages_closed_title" varchar,
  	"status_messages_closed_text" varchar,
  	"logo_id" integer,
  	"logo_alt" varchar DEFAULT 'She & Success Business Awards',
  	"contact_email" varchar DEFAULT 'info@sheandsuccess.ca',
  	"sponsorship_deck_id" integer,
  	"media_kit_url" varchar,
  	"newsletter_text" varchar,
  	"consent_text" varchar,
  	"copyright" varchar,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "navigation_main" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"href" varchar NOT NULL,
  	"new_tab" boolean
  );
  
  CREATE TABLE "navigation_footer_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"href" varchar NOT NULL,
  	"new_tab" boolean,
  	"special" "enum_navigation_footer_links_special"
  );
  
  CREATE TABLE "navigation_footer" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL
  );
  
  CREATE TABLE "navigation" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "award_categories" ADD CONSTRAINT "award_categories_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "judges" ADD CONSTRAINT "judges_photo_id_media_id_fk" FOREIGN KEY ("photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "sponsorship_packages_features" ADD CONSTRAINT "sponsorship_packages_features_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."sponsorship_packages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "team_members" ADD CONSTRAINT "team_members_photo_id_media_id_fk" FOREIGN KEY ("photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "faqs_pages" ADD CONSTRAINT "faqs_pages_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."faqs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "legal_pages_body" ADD CONSTRAINT "legal_pages_body_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."legal_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "legal_pages" ADD CONSTRAINT "legal_pages_seo_image_id_media_id_fk" FOREIGN KEY ("seo_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "users_roles" ADD CONSTRAINT "users_roles_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "users_sessions" ADD CONSTRAINT "users_sessions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_locked_documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_form_submissions_fk" FOREIGN KEY ("form_submissions_id") REFERENCES "public"."form_submissions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_award_categories_fk" FOREIGN KEY ("award_categories_id") REFERENCES "public"."award_categories"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_judges_fk" FOREIGN KEY ("judges_id") REFERENCES "public"."judges"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_sponsorship_packages_fk" FOREIGN KEY ("sponsorship_packages_id") REFERENCES "public"."sponsorship_packages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_team_members_fk" FOREIGN KEY ("team_members_id") REFERENCES "public"."team_members"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_faqs_fk" FOREIGN KEY ("faqs_id") REFERENCES "public"."faqs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_legal_pages_fk" FOREIGN KEY ("legal_pages_id") REFERENCES "public"."legal_pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_documents_fk" FOREIGN KEY ("documents_id") REFERENCES "public"."documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_preferences"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "homepage_moment_stats" ADD CONSTRAINT "homepage_moment_stats_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."homepage"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "homepage_powered_issues" ADD CONSTRAINT "homepage_powered_issues_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "homepage_powered_issues" ADD CONSTRAINT "homepage_powered_issues_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."homepage"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "homepage_process" ADD CONSTRAINT "homepage_process_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "homepage_process" ADD CONSTRAINT "homepage_process_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."homepage"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "homepage_pillars_items" ADD CONSTRAINT "homepage_pillars_items_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "homepage_pillars_items" ADD CONSTRAINT "homepage_pillars_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."homepage"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "homepage_steps_items" ADD CONSTRAINT "homepage_steps_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."homepage"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "homepage" ADD CONSTRAINT "homepage_hero_image_id_media_id_fk" FOREIGN KEY ("hero_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "homepage" ADD CONSTRAINT "homepage_moment_image_id_media_id_fk" FOREIGN KEY ("moment_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "homepage" ADD CONSTRAINT "homepage_origin_image_id_media_id_fk" FOREIGN KEY ("origin_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "homepage" ADD CONSTRAINT "homepage_impact_image_id_media_id_fk" FOREIGN KEY ("impact_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "homepage" ADD CONSTRAINT "homepage_steps_image_id_media_id_fk" FOREIGN KEY ("steps_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "homepage" ADD CONSTRAINT "homepage_seo_image_id_media_id_fk" FOREIGN KEY ("seo_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "about_page_story" ADD CONSTRAINT "about_page_story_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "about_page_story" ADD CONSTRAINT "about_page_story_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."about_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "about_page_principles_items" ADD CONSTRAINT "about_page_principles_items_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "about_page_principles_items" ADD CONSTRAINT "about_page_principles_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."about_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "about_page_numbers_stats" ADD CONSTRAINT "about_page_numbers_stats_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."about_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "about_page_benefits_items" ADD CONSTRAINT "about_page_benefits_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."about_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "about_page" ADD CONSTRAINT "about_page_hero_image_id_media_id_fk" FOREIGN KEY ("hero_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "about_page" ADD CONSTRAINT "about_page_magazine_image_id_media_id_fk" FOREIGN KEY ("magazine_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "about_page" ADD CONSTRAINT "about_page_why_now_image_id_media_id_fk" FOREIGN KEY ("why_now_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "about_page" ADD CONSTRAINT "about_page_benefits_image_id_media_id_fk" FOREIGN KEY ("benefits_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "about_page" ADD CONSTRAINT "about_page_seo_image_id_media_id_fk" FOREIGN KEY ("seo_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "categories_page" ADD CONSTRAINT "categories_page_hero_image_id_media_id_fk" FOREIGN KEY ("hero_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "categories_page" ADD CONSTRAINT "categories_page_seo_image_id_media_id_fk" FOREIGN KEY ("seo_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "sponsorship_page_reasons_items" ADD CONSTRAINT "sponsorship_page_reasons_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."sponsorship_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "sponsorship_page_why_items" ADD CONSTRAINT "sponsorship_page_why_items_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "sponsorship_page_why_items" ADD CONSTRAINT "sponsorship_page_why_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."sponsorship_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "sponsorship_page" ADD CONSTRAINT "sponsorship_page_reasons_image_id_media_id_fk" FOREIGN KEY ("reasons_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "sponsorship_page" ADD CONSTRAINT "sponsorship_page_seo_image_id_media_id_fk" FOREIGN KEY ("seo_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "judging_page_standards_items" ADD CONSTRAINT "judging_page_standards_items_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "judging_page_standards_items" ADD CONSTRAINT "judging_page_standards_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."judging_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "judging_page" ADD CONSTRAINT "judging_page_intro_image_id_media_id_fk" FOREIGN KEY ("intro_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "judging_page" ADD CONSTRAINT "judging_page_seo_image_id_media_id_fk" FOREIGN KEY ("seo_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "faq_page" ADD CONSTRAINT "faq_page_seo_image_id_media_id_fk" FOREIGN KEY ("seo_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "contact_page_groups_lines" ADD CONSTRAINT "contact_page_groups_lines_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."contact_page_groups"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "contact_page_groups" ADD CONSTRAINT "contact_page_groups_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."contact_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "contact_page_form_topics" ADD CONSTRAINT "contact_page_form_topics_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."contact_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "contact_page" ADD CONSTRAINT "contact_page_seo_image_id_media_id_fk" FOREIGN KEY ("seo_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "nominate_page_how_items" ADD CONSTRAINT "nominate_page_how_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."nominate_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "nominate_page" ADD CONSTRAINT "nominate_page_hero_image_id_media_id_fk" FOREIGN KEY ("hero_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "nominate_page" ADD CONSTRAINT "nominate_page_who_image_id_media_id_fk" FOREIGN KEY ("who_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "nominate_page" ADD CONSTRAINT "nominate_page_how_image_id_media_id_fk" FOREIGN KEY ("how_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "nominate_page" ADD CONSTRAINT "nominate_page_seo_image_id_media_id_fk" FOREIGN KEY ("seo_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site_settings_timeline" ADD CONSTRAINT "site_settings_timeline_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings_socials" ADD CONSTRAINT "site_settings_socials_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_sponsorship_deck_id_documents_id_fk" FOREIGN KEY ("sponsorship_deck_id") REFERENCES "public"."documents"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "navigation_main" ADD CONSTRAINT "navigation_main_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."navigation"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "navigation_footer_links" ADD CONSTRAINT "navigation_footer_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."navigation_footer"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "navigation_footer" ADD CONSTRAINT "navigation_footer_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."navigation"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "form_submissions_updated_at_idx" ON "form_submissions" USING btree ("updated_at");
  CREATE INDEX "form_submissions_created_at_idx" ON "form_submissions" USING btree ("created_at");
  CREATE UNIQUE INDEX "award_categories_anchor_idx" ON "award_categories" USING btree ("anchor");
  CREATE INDEX "award_categories_image_idx" ON "award_categories" USING btree ("image_id");
  CREATE INDEX "award_categories_order_idx" ON "award_categories" USING btree ("order");
  CREATE INDEX "award_categories_updated_at_idx" ON "award_categories" USING btree ("updated_at");
  CREATE INDEX "award_categories_created_at_idx" ON "award_categories" USING btree ("created_at");
  CREATE INDEX "judges_photo_idx" ON "judges" USING btree ("photo_id");
  CREATE INDEX "judges_year_idx" ON "judges" USING btree ("year");
  CREATE INDEX "judges_order_idx" ON "judges" USING btree ("order");
  CREATE INDEX "judges_updated_at_idx" ON "judges" USING btree ("updated_at");
  CREATE INDEX "judges_created_at_idx" ON "judges" USING btree ("created_at");
  CREATE INDEX "sponsorship_packages_features_order_idx" ON "sponsorship_packages_features" USING btree ("_order");
  CREATE INDEX "sponsorship_packages_features_parent_id_idx" ON "sponsorship_packages_features" USING btree ("_parent_id");
  CREATE INDEX "sponsorship_packages_order_idx" ON "sponsorship_packages" USING btree ("order");
  CREATE INDEX "sponsorship_packages_updated_at_idx" ON "sponsorship_packages" USING btree ("updated_at");
  CREATE INDEX "sponsorship_packages_created_at_idx" ON "sponsorship_packages" USING btree ("created_at");
  CREATE INDEX "team_members_photo_idx" ON "team_members" USING btree ("photo_id");
  CREATE INDEX "team_members_order_idx" ON "team_members" USING btree ("order");
  CREATE INDEX "team_members_updated_at_idx" ON "team_members" USING btree ("updated_at");
  CREATE INDEX "team_members_created_at_idx" ON "team_members" USING btree ("created_at");
  CREATE INDEX "faqs_pages_order_idx" ON "faqs_pages" USING btree ("order");
  CREATE INDEX "faqs_pages_parent_idx" ON "faqs_pages" USING btree ("parent_id");
  CREATE INDEX "faqs_order_idx" ON "faqs" USING btree ("order");
  CREATE INDEX "faqs_updated_at_idx" ON "faqs" USING btree ("updated_at");
  CREATE INDEX "faqs_created_at_idx" ON "faqs" USING btree ("created_at");
  CREATE INDEX "legal_pages_body_order_idx" ON "legal_pages_body" USING btree ("_order");
  CREATE INDEX "legal_pages_body_parent_id_idx" ON "legal_pages_body" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "legal_pages_slug_idx" ON "legal_pages" USING btree ("slug");
  CREATE INDEX "legal_pages_seo_seo_image_idx" ON "legal_pages" USING btree ("seo_image_id");
  CREATE INDEX "legal_pages_updated_at_idx" ON "legal_pages" USING btree ("updated_at");
  CREATE INDEX "legal_pages_created_at_idx" ON "legal_pages" USING btree ("created_at");
  CREATE INDEX "media_source_url_idx" ON "media" USING btree ("source_url");
  CREATE INDEX "media_updated_at_idx" ON "media" USING btree ("updated_at");
  CREATE INDEX "media_created_at_idx" ON "media" USING btree ("created_at");
  CREATE UNIQUE INDEX "media_filename_idx" ON "media" USING btree ("filename");
  CREATE INDEX "media_sizes_thumbnail_sizes_thumbnail_filename_idx" ON "media" USING btree ("sizes_thumbnail_filename");
  CREATE INDEX "media_sizes_portrait_sizes_portrait_filename_idx" ON "media" USING btree ("sizes_portrait_filename");
  CREATE INDEX "media_sizes_card_sizes_card_filename_idx" ON "media" USING btree ("sizes_card_filename");
  CREATE INDEX "media_sizes_medium_sizes_medium_filename_idx" ON "media" USING btree ("sizes_medium_filename");
  CREATE INDEX "media_sizes_large_sizes_large_filename_idx" ON "media" USING btree ("sizes_large_filename");
  CREATE INDEX "media_sizes_xlarge_sizes_xlarge_filename_idx" ON "media" USING btree ("sizes_xlarge_filename");
  CREATE INDEX "documents_updated_at_idx" ON "documents" USING btree ("updated_at");
  CREATE INDEX "documents_created_at_idx" ON "documents" USING btree ("created_at");
  CREATE UNIQUE INDEX "documents_filename_idx" ON "documents" USING btree ("filename");
  CREATE INDEX "users_roles_order_idx" ON "users_roles" USING btree ("order");
  CREATE INDEX "users_roles_parent_idx" ON "users_roles" USING btree ("parent_id");
  CREATE INDEX "users_sessions_order_idx" ON "users_sessions" USING btree ("_order");
  CREATE INDEX "users_sessions_parent_id_idx" ON "users_sessions" USING btree ("_parent_id");
  CREATE INDEX "users_updated_at_idx" ON "users" USING btree ("updated_at");
  CREATE INDEX "users_created_at_idx" ON "users" USING btree ("created_at");
  CREATE UNIQUE INDEX "users_email_idx" ON "users" USING btree ("email");
  CREATE UNIQUE INDEX "payload_kv_key_idx" ON "payload_kv" USING btree ("key");
  CREATE INDEX "payload_locked_documents_global_slug_idx" ON "payload_locked_documents" USING btree ("global_slug");
  CREATE INDEX "payload_locked_documents_updated_at_idx" ON "payload_locked_documents" USING btree ("updated_at");
  CREATE INDEX "payload_locked_documents_created_at_idx" ON "payload_locked_documents" USING btree ("created_at");
  CREATE INDEX "payload_locked_documents_rels_order_idx" ON "payload_locked_documents_rels" USING btree ("order");
  CREATE INDEX "payload_locked_documents_rels_parent_idx" ON "payload_locked_documents_rels" USING btree ("parent_id");
  CREATE INDEX "payload_locked_documents_rels_path_idx" ON "payload_locked_documents_rels" USING btree ("path");
  CREATE INDEX "payload_locked_documents_rels_form_submissions_id_idx" ON "payload_locked_documents_rels" USING btree ("form_submissions_id");
  CREATE INDEX "payload_locked_documents_rels_award_categories_id_idx" ON "payload_locked_documents_rels" USING btree ("award_categories_id");
  CREATE INDEX "payload_locked_documents_rels_judges_id_idx" ON "payload_locked_documents_rels" USING btree ("judges_id");
  CREATE INDEX "payload_locked_documents_rels_sponsorship_packages_id_idx" ON "payload_locked_documents_rels" USING btree ("sponsorship_packages_id");
  CREATE INDEX "payload_locked_documents_rels_team_members_id_idx" ON "payload_locked_documents_rels" USING btree ("team_members_id");
  CREATE INDEX "payload_locked_documents_rels_faqs_id_idx" ON "payload_locked_documents_rels" USING btree ("faqs_id");
  CREATE INDEX "payload_locked_documents_rels_legal_pages_id_idx" ON "payload_locked_documents_rels" USING btree ("legal_pages_id");
  CREATE INDEX "payload_locked_documents_rels_media_id_idx" ON "payload_locked_documents_rels" USING btree ("media_id");
  CREATE INDEX "payload_locked_documents_rels_documents_id_idx" ON "payload_locked_documents_rels" USING btree ("documents_id");
  CREATE INDEX "payload_locked_documents_rels_users_id_idx" ON "payload_locked_documents_rels" USING btree ("users_id");
  CREATE INDEX "payload_preferences_key_idx" ON "payload_preferences" USING btree ("key");
  CREATE INDEX "payload_preferences_updated_at_idx" ON "payload_preferences" USING btree ("updated_at");
  CREATE INDEX "payload_preferences_created_at_idx" ON "payload_preferences" USING btree ("created_at");
  CREATE INDEX "payload_preferences_rels_order_idx" ON "payload_preferences_rels" USING btree ("order");
  CREATE INDEX "payload_preferences_rels_parent_idx" ON "payload_preferences_rels" USING btree ("parent_id");
  CREATE INDEX "payload_preferences_rels_path_idx" ON "payload_preferences_rels" USING btree ("path");
  CREATE INDEX "payload_preferences_rels_users_id_idx" ON "payload_preferences_rels" USING btree ("users_id");
  CREATE INDEX "payload_migrations_updated_at_idx" ON "payload_migrations" USING btree ("updated_at");
  CREATE INDEX "payload_migrations_created_at_idx" ON "payload_migrations" USING btree ("created_at");
  CREATE INDEX "homepage_moment_stats_order_idx" ON "homepage_moment_stats" USING btree ("_order");
  CREATE INDEX "homepage_moment_stats_parent_id_idx" ON "homepage_moment_stats" USING btree ("_parent_id");
  CREATE INDEX "homepage_powered_issues_order_idx" ON "homepage_powered_issues" USING btree ("_order");
  CREATE INDEX "homepage_powered_issues_parent_id_idx" ON "homepage_powered_issues" USING btree ("_parent_id");
  CREATE INDEX "homepage_powered_issues_image_idx" ON "homepage_powered_issues" USING btree ("image_id");
  CREATE INDEX "homepage_process_order_idx" ON "homepage_process" USING btree ("_order");
  CREATE INDEX "homepage_process_parent_id_idx" ON "homepage_process" USING btree ("_parent_id");
  CREATE INDEX "homepage_process_image_idx" ON "homepage_process" USING btree ("image_id");
  CREATE INDEX "homepage_pillars_items_order_idx" ON "homepage_pillars_items" USING btree ("_order");
  CREATE INDEX "homepage_pillars_items_parent_id_idx" ON "homepage_pillars_items" USING btree ("_parent_id");
  CREATE INDEX "homepage_pillars_items_image_idx" ON "homepage_pillars_items" USING btree ("image_id");
  CREATE INDEX "homepage_steps_items_order_idx" ON "homepage_steps_items" USING btree ("_order");
  CREATE INDEX "homepage_steps_items_parent_id_idx" ON "homepage_steps_items" USING btree ("_parent_id");
  CREATE INDEX "homepage_hero_hero_image_idx" ON "homepage" USING btree ("hero_image_id");
  CREATE INDEX "homepage_moment_moment_image_idx" ON "homepage" USING btree ("moment_image_id");
  CREATE INDEX "homepage_origin_origin_image_idx" ON "homepage" USING btree ("origin_image_id");
  CREATE INDEX "homepage_impact_impact_image_idx" ON "homepage" USING btree ("impact_image_id");
  CREATE INDEX "homepage_steps_steps_image_idx" ON "homepage" USING btree ("steps_image_id");
  CREATE INDEX "homepage_seo_seo_image_idx" ON "homepage" USING btree ("seo_image_id");
  CREATE INDEX "about_page_story_order_idx" ON "about_page_story" USING btree ("_order");
  CREATE INDEX "about_page_story_parent_id_idx" ON "about_page_story" USING btree ("_parent_id");
  CREATE INDEX "about_page_story_image_idx" ON "about_page_story" USING btree ("image_id");
  CREATE INDEX "about_page_principles_items_order_idx" ON "about_page_principles_items" USING btree ("_order");
  CREATE INDEX "about_page_principles_items_parent_id_idx" ON "about_page_principles_items" USING btree ("_parent_id");
  CREATE INDEX "about_page_principles_items_image_idx" ON "about_page_principles_items" USING btree ("image_id");
  CREATE INDEX "about_page_numbers_stats_order_idx" ON "about_page_numbers_stats" USING btree ("_order");
  CREATE INDEX "about_page_numbers_stats_parent_id_idx" ON "about_page_numbers_stats" USING btree ("_parent_id");
  CREATE INDEX "about_page_benefits_items_order_idx" ON "about_page_benefits_items" USING btree ("_order");
  CREATE INDEX "about_page_benefits_items_parent_id_idx" ON "about_page_benefits_items" USING btree ("_parent_id");
  CREATE INDEX "about_page_hero_hero_image_idx" ON "about_page" USING btree ("hero_image_id");
  CREATE INDEX "about_page_magazine_magazine_image_idx" ON "about_page" USING btree ("magazine_image_id");
  CREATE INDEX "about_page_why_now_why_now_image_idx" ON "about_page" USING btree ("why_now_image_id");
  CREATE INDEX "about_page_benefits_benefits_image_idx" ON "about_page" USING btree ("benefits_image_id");
  CREATE INDEX "about_page_seo_seo_image_idx" ON "about_page" USING btree ("seo_image_id");
  CREATE INDEX "categories_page_hero_hero_image_idx" ON "categories_page" USING btree ("hero_image_id");
  CREATE INDEX "categories_page_seo_seo_image_idx" ON "categories_page" USING btree ("seo_image_id");
  CREATE INDEX "sponsorship_page_reasons_items_order_idx" ON "sponsorship_page_reasons_items" USING btree ("_order");
  CREATE INDEX "sponsorship_page_reasons_items_parent_id_idx" ON "sponsorship_page_reasons_items" USING btree ("_parent_id");
  CREATE INDEX "sponsorship_page_why_items_order_idx" ON "sponsorship_page_why_items" USING btree ("_order");
  CREATE INDEX "sponsorship_page_why_items_parent_id_idx" ON "sponsorship_page_why_items" USING btree ("_parent_id");
  CREATE INDEX "sponsorship_page_why_items_image_idx" ON "sponsorship_page_why_items" USING btree ("image_id");
  CREATE INDEX "sponsorship_page_reasons_reasons_image_idx" ON "sponsorship_page" USING btree ("reasons_image_id");
  CREATE INDEX "sponsorship_page_seo_seo_image_idx" ON "sponsorship_page" USING btree ("seo_image_id");
  CREATE INDEX "judging_page_standards_items_order_idx" ON "judging_page_standards_items" USING btree ("_order");
  CREATE INDEX "judging_page_standards_items_parent_id_idx" ON "judging_page_standards_items" USING btree ("_parent_id");
  CREATE INDEX "judging_page_standards_items_image_idx" ON "judging_page_standards_items" USING btree ("image_id");
  CREATE INDEX "judging_page_intro_intro_image_idx" ON "judging_page" USING btree ("intro_image_id");
  CREATE INDEX "judging_page_seo_seo_image_idx" ON "judging_page" USING btree ("seo_image_id");
  CREATE INDEX "faq_page_seo_seo_image_idx" ON "faq_page" USING btree ("seo_image_id");
  CREATE INDEX "contact_page_groups_lines_order_idx" ON "contact_page_groups_lines" USING btree ("_order");
  CREATE INDEX "contact_page_groups_lines_parent_id_idx" ON "contact_page_groups_lines" USING btree ("_parent_id");
  CREATE INDEX "contact_page_groups_order_idx" ON "contact_page_groups" USING btree ("_order");
  CREATE INDEX "contact_page_groups_parent_id_idx" ON "contact_page_groups" USING btree ("_parent_id");
  CREATE INDEX "contact_page_form_topics_order_idx" ON "contact_page_form_topics" USING btree ("_order");
  CREATE INDEX "contact_page_form_topics_parent_id_idx" ON "contact_page_form_topics" USING btree ("_parent_id");
  CREATE INDEX "contact_page_seo_seo_image_idx" ON "contact_page" USING btree ("seo_image_id");
  CREATE INDEX "nominate_page_how_items_order_idx" ON "nominate_page_how_items" USING btree ("_order");
  CREATE INDEX "nominate_page_how_items_parent_id_idx" ON "nominate_page_how_items" USING btree ("_parent_id");
  CREATE INDEX "nominate_page_hero_hero_image_idx" ON "nominate_page" USING btree ("hero_image_id");
  CREATE INDEX "nominate_page_who_who_image_idx" ON "nominate_page" USING btree ("who_image_id");
  CREATE INDEX "nominate_page_how_how_image_idx" ON "nominate_page" USING btree ("how_image_id");
  CREATE INDEX "nominate_page_seo_seo_image_idx" ON "nominate_page" USING btree ("seo_image_id");
  CREATE INDEX "site_settings_timeline_order_idx" ON "site_settings_timeline" USING btree ("_order");
  CREATE INDEX "site_settings_timeline_parent_id_idx" ON "site_settings_timeline" USING btree ("_parent_id");
  CREATE INDEX "site_settings_socials_order_idx" ON "site_settings_socials" USING btree ("_order");
  CREATE INDEX "site_settings_socials_parent_id_idx" ON "site_settings_socials" USING btree ("_parent_id");
  CREATE INDEX "site_settings_logo_idx" ON "site_settings" USING btree ("logo_id");
  CREATE INDEX "site_settings_sponsorship_deck_idx" ON "site_settings" USING btree ("sponsorship_deck_id");
  CREATE INDEX "navigation_main_order_idx" ON "navigation_main" USING btree ("_order");
  CREATE INDEX "navigation_main_parent_id_idx" ON "navigation_main" USING btree ("_parent_id");
  CREATE INDEX "navigation_footer_links_order_idx" ON "navigation_footer_links" USING btree ("_order");
  CREATE INDEX "navigation_footer_links_parent_id_idx" ON "navigation_footer_links" USING btree ("_parent_id");
  CREATE INDEX "navigation_footer_order_idx" ON "navigation_footer" USING btree ("_order");
  CREATE INDEX "navigation_footer_parent_id_idx" ON "navigation_footer" USING btree ("_parent_id");`)

  // Supabase exposes the public schema through its own API. Row-level security with no policies keeps every
  // CMS table closed to that API (the CMS itself connects as the table owner, which RLS does not restrict).
  await db.execute(sql`
  DO $$
  DECLARE t record;
  BEGIN
    FOR t IN SELECT tablename FROM pg_tables WHERE schemaname = 'public' LOOP
      EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t.tablename);
    END LOOP;
  END $$;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "form_submissions" CASCADE;
  DROP TABLE "award_categories" CASCADE;
  DROP TABLE "judges" CASCADE;
  DROP TABLE "sponsorship_packages_features" CASCADE;
  DROP TABLE "sponsorship_packages" CASCADE;
  DROP TABLE "team_members" CASCADE;
  DROP TABLE "faqs_pages" CASCADE;
  DROP TABLE "faqs" CASCADE;
  DROP TABLE "legal_pages_body" CASCADE;
  DROP TABLE "legal_pages" CASCADE;
  DROP TABLE "media" CASCADE;
  DROP TABLE "documents" CASCADE;
  DROP TABLE "users_roles" CASCADE;
  DROP TABLE "users_sessions" CASCADE;
  DROP TABLE "users" CASCADE;
  DROP TABLE "payload_kv" CASCADE;
  DROP TABLE "payload_locked_documents" CASCADE;
  DROP TABLE "payload_locked_documents_rels" CASCADE;
  DROP TABLE "payload_preferences" CASCADE;
  DROP TABLE "payload_preferences_rels" CASCADE;
  DROP TABLE "payload_migrations" CASCADE;
  DROP TABLE "homepage_moment_stats" CASCADE;
  DROP TABLE "homepage_powered_issues" CASCADE;
  DROP TABLE "homepage_process" CASCADE;
  DROP TABLE "homepage_pillars_items" CASCADE;
  DROP TABLE "homepage_steps_items" CASCADE;
  DROP TABLE "homepage" CASCADE;
  DROP TABLE "about_page_story" CASCADE;
  DROP TABLE "about_page_principles_items" CASCADE;
  DROP TABLE "about_page_numbers_stats" CASCADE;
  DROP TABLE "about_page_benefits_items" CASCADE;
  DROP TABLE "about_page" CASCADE;
  DROP TABLE "categories_page" CASCADE;
  DROP TABLE "sponsorship_page_reasons_items" CASCADE;
  DROP TABLE "sponsorship_page_why_items" CASCADE;
  DROP TABLE "sponsorship_page" CASCADE;
  DROP TABLE "judging_page_standards_items" CASCADE;
  DROP TABLE "judging_page" CASCADE;
  DROP TABLE "faq_page" CASCADE;
  DROP TABLE "contact_page_groups_lines" CASCADE;
  DROP TABLE "contact_page_groups" CASCADE;
  DROP TABLE "contact_page_form_topics" CASCADE;
  DROP TABLE "contact_page" CASCADE;
  DROP TABLE "nominate_page_how_items" CASCADE;
  DROP TABLE "nominate_page" CASCADE;
  DROP TABLE "site_settings_timeline" CASCADE;
  DROP TABLE "site_settings_socials" CASCADE;
  DROP TABLE "site_settings" CASCADE;
  DROP TABLE "navigation_main" CASCADE;
  DROP TABLE "navigation_footer_links" CASCADE;
  DROP TABLE "navigation_footer" CASCADE;
  DROP TABLE "navigation" CASCADE;
  DROP TYPE "public"."enum_form_submissions_kind";
  DROP TYPE "public"."enum_form_submissions_status";
  DROP TYPE "public"."enum_sponsorship_packages_placement";
  DROP TYPE "public"."enum_faqs_pages";
  DROP TYPE "public"."enum_legal_pages_body_kind";
  DROP TYPE "public"."enum_legal_pages_slug";
  DROP TYPE "public"."enum_users_roles";
  DROP TYPE "public"."enum_homepage_process_button_kind";
  DROP TYPE "public"."enum_homepage_steps_items_icon";
  DROP TYPE "public"."enum_contact_page_groups_icon";
  DROP TYPE "public"."enum_site_settings_socials_network";
  DROP TYPE "public"."enum_site_settings_nomination_status";
  DROP TYPE "public"."enum_navigation_footer_links_special";`)
}
